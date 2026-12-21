// Checks the extension on the real YouTube, once per account mode.
//   npm test                     every account that is set up
//   npm test -- signed-out free  only these
// Set SCREENSHOTS to a folder to keep pictures of what was tested.
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openBrowser } from "./browser.mjs";
import { ACCOUNTS, profilePath } from "./profiles.mjs";

const VIDEO = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const EVERYWHERE = [
  "hide-menu-shorts", "hide-menu-lists", "hide-menu-explore", "hide-menu-more", "hide-menu-report", "hide-menu-footer",
  "theater-mode", "resume-videos", "hide-shorts", "hide-promos",
];
const ADS = ["hide-home-ads", "speed-up-ads", "hide-watch-ads"];
const EXPECTED = {
  "signed-out": [...EVERYWHERE, ...ADS, "restore-home-feed", "hide-menu-account-links", "hide-menu-sign-in"],
  free: [...EVERYWHERE, ...ADS, "hide-home-feed", "hide-menu-settings"],
  premium: [...EVERYWHERE, "hide-home-feed", "hide-menu-settings"],
};
const MODES = Object.keys(EXPECTED);

const HOME_GRID = `document.querySelector('ytd-browse[page-subtype="home"] ytd-rich-grid-renderer')`;
const MENU_OPEN = `document.querySelector('ytd-guide-renderer a[href="/"]')?.offsetHeight > 0`;
async function setMenu(page, open) {
  if ((await page.run(MENU_OPEN)) === open) return;
  await page.run(`document.querySelector("#guide-button button, yt-icon-button#guide-button").click(), 1`);
  await page.until(open ? MENU_OPEN : `!(${MENU_OPEN})`, 10);
}
// The links of the menu (or of the narrow bar) that are shown, from top to bottom.
const linkOrder = (entry) => `[...document.querySelectorAll("${entry} a[href]")]
  .filter((link) => link.offsetHeight)
  .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  .map((link) => link.getAttribute("href")).join(" ")`;
const ORDER = "/ /feed/subscriptions /feed/you";
const PLAYER = `document.querySelector("#movie_player")`;
const PLAYING = `${PLAYER} && !${PLAYER}.classList.contains("ad-showing") && ${PLAYER}.querySelector("video").currentTime > 1`;

// True once <html> carries the attributes of exactly these features.
function hasFeatures(mode) {
  const names = JSON.stringify(EXPECTED[mode].map((id) => `data-by-${id}`).sort().join());
  return `document.documentElement.getAttributeNames()
    .filter((name) => name.startsWith("data-by-") && name !== "data-by-account").sort().join() === ${names}`;
}

// Changes storage from the popup, then reloads it and waits for the new page.
async function reloadPopup(popup, change) {
  await popup.run(`window.stale = true; ${change}.then(() => location.reload()), 1`);
  await popup.until(`!window.stale && document.getElementById("open-settings").title && document.getElementById("account").textContent`);
}

async function testAccount(mode, browser, check, screenshot) {
  const popup = await browser.openPopup();
  await popup.until(`document.getElementById("open-settings").title`);
  await reloadPopup(popup, "browser.storage.local.clear()");

  // Account
  const home = await browser.newPage("https://www.youtube.com/");
  await home.until(`document.documentElement.hasAttribute("data-by-account")`);
  const detected = await home.run(`document.documentElement.getAttribute("data-by-account")`);
  check(`account is detected as ${mode}`, detected === mode, `detected: ${detected}`);
  if (detected !== mode) return;
  check("only this mode's features are on", await home.until(hasFeatures(mode)));
  check("popup follows the detected account", await popup.until(`settings.account === "${mode}"`));

  // Popup groups
  const groups = `[...document.querySelectorAll("details")]`;
  check("groups start closed", await popup.run(`${groups}.length === 4 && ${groups}.every((group) => !group.open)`));
  await screenshot(popup, "popup-closed", 320, 420);
  await popup.run(`${groups}[0].querySelector("summary").click(), 1`);
  await popup.until(`${groups}[0].open`);
  await popup.run(`${groups}[1].querySelector("summary").click(), 1`);
  check("opening a group closes the others", await popup.until(`${groups}[1].open && !${groups}[0].open`));
  await screenshot(popup, "popup-open", 320, 420);

  // Home page
  if (mode === "signed-out") {
    check("home page is filled", await home.until(
      `document.querySelectorAll("ytd-rich-grid-renderer[data-by-restored] ytd-rich-item-renderer").length > 8`, 25));
  } else {
    check("home page recommendations are hidden", await home.until(
      `${HOME_GRID} && getComputedStyle(${HOME_GRID}).display === "none"`));
  }

  // Side menu. YouTube remembers whether it was left open, so it is opened first.
  await home.until(`document.querySelectorAll("ytd-guide-renderer ytd-guide-entry-renderer a[href]").length > 3`, 25);
  await setMenu(home, true);
  const unwanted = `[...document.querySelectorAll("ytd-guide-renderer ytd-guide-entry-renderer")].filter((entry) =>
    entry.offsetHeight && entry.querySelector('a[title="Shorts"], a[href="/gaming"], a[href="/premium"], a[href="/reporthistory"]'))`;
  check("side menu has no unwanted entries", await home.until(`${unwanted}.length === 0`, 5));
  // Signed out, only Home is left.
  const kept = JSON.stringify(mode === "signed-out" ? ["/"] : ["/", "/feed/you", "/feed/subscriptions"]);
  const shown = `[...document.querySelectorAll("ytd-guide-entry-renderer a[href], ytd-mini-guide-entry-renderer a[href]")]
    .filter((link) => link.offsetHeight).map((link) => link.getAttribute("href"))`;
  check(mode === "signed-out" ? "side menu keeps only Home" : "side menu keeps Home, You and Subscriptions", await home.until(
    `${kept}.every((path) => document.querySelector(\`ytd-guide-entry-renderer a[href="\${path}"]\`)?.offsetHeight) &&
      (${JSON.stringify(mode)} !== "signed-out" || !${shown}.some((path) => ["/feed/subscriptions", "/feed/you", "/feed/history"].includes(path)))`, 5),
    await home.run(`[...document.querySelectorAll("ytd-guide-entry-renderer a[href]")].filter((link) => link.offsetHeight).map((link) => link.getAttribute("href")).join(" ")`).catch(() => ""));
  const listed = `[...document.querySelectorAll("ytd-guide-renderer ytd-guide-section-renderer")]
    .filter((section) => section.querySelector('a[href="/feed/you"], a[href="/feed/subscriptions"]'))
    .flatMap((section) => [...section.querySelectorAll("ytd-guide-entry-renderer, #expander-collapser-button, .arrow-icon")])
    .filter((item) => item.offsetHeight && (item.matches(".arrow-icon") ||
      !["/", "/feed/you", "/feed/subscriptions"].includes(item.querySelector("a")?.getAttribute("href"))))`;
  check("You and Subscriptions show no lists or arrows", await home.until(`${listed}.length === 0`, 5),
    await home.run(`${listed}.map((item) => item.querySelector("a")?.getAttribute("href") ?? item.id).join(" ")`).catch(() => ""));
  await screenshot(home, "home");
  if (mode !== "signed-out") {
    check("menu order is Home, Subscriptions, You", await home.until(`${linkOrder("ytd-guide-renderer ytd-guide-entry-renderer")} === "${ORDER}"`, 5),
      await home.run(linkOrder("ytd-guide-renderer ytd-guide-entry-renderer")));
  }

  // YouTube's surveys open in the same kind of dialog as other pop-ups; only they go away.
  const dialog = (child) => `(async () => {
    const dialog = document.createElement("tp-yt-paper-dialog");
    dialog.append(document.createElement("${child}"));
    document.querySelector("ytd-popup-container").append(dialog);
    dialog.open();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const shown = getComputedStyle(dialog).display !== "none";
    dialog.close();
    dialog.remove();
    return shown;
  })()`;
  check("survey pop-ups are hidden, other dialogs stay",
    !(await home.run(dialog("ytd-single-option-survey-renderer"))) && (await home.run(dialog("ytd-other-renderer"))));

  if (mode !== "signed-out") {
    // The narrow bar, shown while the menu is closed, opens the same lists on hover.
    await setMenu(home, false);
    check("narrow bar order is Home, Subscriptions, You", await home.until(`${linkOrder("ytd-mini-guide-entry-renderer")} === "${ORDER}"`, 5),
      await home.run(linkOrder("ytd-mini-guide-entry-renderer")));
    for (const [name, path, link] of [["You", "/feed/you", 'a[href="/feed/history"]'], ["Subscriptions", "/feed/subscriptions", 'a[href^="/@"]']]) {
      const icon = `ytd-mini-guide-entry-renderer:has(a[href="${path}"])`;
      await home.until(`document.querySelector('${icon}')?.offsetHeight`, 10);
      await home.hover(icon);
      const popup = `[...document.querySelectorAll("ytd-popup-container tp-yt-iron-dropdown")].find((menu) =>
        !menu.hasAttribute("aria-hidden") && menu.querySelector('${link}'))`;
      check(`hovering ${name} opens no list`, await home.until(`${popup} && !${popup}.offsetHeight`, 10),
        await home.run(`String(${popup}?.offsetHeight)`).catch(() => ""));
      await home.hover("#logo");
    }
    await setMenu(home, true);
  }

  // Watch page
  const watch = await browser.newPage(VIDEO);
  check("video plays", await watch.until(PLAYING, 60));
  check("theater mode is on", await watch.until(`document.querySelector("ytd-watch-flexy").hasAttribute("theater")`));
  const video = `${PLAYER}.querySelector("video")`;
  if (mode !== "premium") {
    await watch.run(`${PLAYER}.classList.add("ad-showing"), 1`);
    check("ads are silent, black and fast", await watch.until(
      `${video}.muted && ${video}.playbackRate === 16 && getComputedStyle(${video}).opacity === "0"`, 5));
    await watch.run(`${PLAYER}.classList.remove("ad-showing"), 1`);
    check("sound and speed come back", await watch.until(`!${video}.muted && ${video}.playbackRate === 1`, 5));
  }
  await screenshot(watch, "watch");

  // Resume
  const VIDEO_ID = new URL(VIDEO).searchParams.get("v");
  const saved = `browser.storage.local.get("resume:${VIDEO_ID}").then((all) => all["resume:${VIDEO_ID}"]?.time ?? 0)`;
  await watch.run(`${video}.currentTime = 60, ${video}.pause(), 1`);
  check("position is saved", await popup.until(`${saved}.then((time) => time >= 59)`, 10));
  await watch.goto(VIDEO);
  check("video continues where it was left", await watch.until(`${PLAYING} && ${video}.currentTime >= 59`, 60));

  const old = { id: "aaaaaaaaaaa", title: "Old", time: 30, duration: 100, updatedAt: Date.now() - 15 * 86400000 };
  await reloadPopup(popup, `browser.storage.local.set({ "resume:${old.id}": ${JSON.stringify(old)} })`);
  await popup.run(`[...document.querySelectorAll("details")][2].querySelector("summary").click(), 1`);
  const listButton = `document.querySelector("#resume-videos").closest(".row").querySelector(".view-button")`;
  check("saved videos button shows while the feature is on", await popup.until(`!${listButton}.hidden`));
  await popup.run(`${listButton}.click(), 1`);
  const items = `[...document.querySelectorAll("#saved-list li")].map((item) => item.dataset.id).join()`;
  check("saved videos are listed", await popup.until(`${items} === "${VIDEO_ID}"`, 5));
  check("positions older than 14 days are deleted", await popup.until(`browser.storage.local.get("resume:${old.id}").then((all) => !all["resume:${old.id}"])`, 5));
  await screenshot(popup, "popup-saved", 320, 420);
  await popup.run(`document.querySelector("#saved-list .delete-button").click(), 1`);
  check("a saved video can be deleted", await popup.until(`${items} === "" && !document.getElementById("saved-empty").hidden`, 5));
  const playedTo = await watch.run(`${video}.play(), ${video}.currentTime`);
  await watch.until(`${video}.currentTime > ${playedTo} + 4`, 10);
  check("it stays deleted while the video plays on", await popup.run(`${saved}.then((time) => time === 0)`));
  await popup.run(`document.querySelector("#saved-videos .back-button").click(), 1`);

  // Developer mode
  const set = (id, value) => popup.run(`{
    const input = document.getElementById("${id}");
    input.type === "checkbox" ? (input.checked = ${JSON.stringify(value)}) : (input.value = ${JSON.stringify(value)});
    input.dispatchEvent(new Event("change"));
  } 1`);
  const modeRow = `document.getElementById("mode-row")`;
  check("mode choice is hidden at first", await popup.run(`${modeRow}.hidden`));
  await set("developer-mode", true);
  check("developer mode shows the mode choice", await popup.until(`!${modeRow}.hidden`));
  await screenshot(popup, "popup-developer", 320, 420);
  for (const other of MODES) {
    await set("mode", other);
    const rows = JSON.stringify([...EXPECTED[other]].sort().join());
    const page = await watch.until(hasFeatures(other), 5);
    const list = await popup.until(
      `[...document.querySelectorAll("#features .row:not([hidden]) input")].map((input) => input.id).sort().join() === ${rows}`, 5);
    check(`mode can be set to ${other}`, page && list, `page: ${page}, popup: ${list}`);
  }
  await set("developer-mode", false);
  check("leaving developer mode returns to the detected account", await watch.until(hasFeatures(mode), 5));

  // The switch for the whole extension
  const noFeatures = `!document.documentElement.getAttributeNames().some((name) => name.startsWith("data-by-") && name !== "data-by-account")`;
  await set("enabled", false);
  check("turning the extension off removes every feature", await watch.until(noFeatures, 5) &&
    await popup.until(`document.getElementById("home-main").inert`, 5));
  await screenshot(popup, "popup-off", 320, 420);
  await set("enabled", true);
  check("turning it on brings them back", await watch.until(hasFeatures(mode), 5) &&
    await popup.until(`!document.getElementById("home-main").inert`, 5));

  // Reload button. The test popup is a tab of its own, so it is pointed at the watch page, the
  // tab opened last.
  await watch.run(`window.beforeReload = true, 1`);
  // The click waits a moment, so the answer arrives before the popup closes itself.
  await popup.run(`browser.tabs.query({}).then((tabs) => {
    const watchTab = tabs.reduce((last, tab) => (tab.id > last.id ? tab : last));
    browser.tabs.query = async () => [watchTab];
    setTimeout(() => document.getElementById("reload-page").click(), 100);
    return 1;
  })`);
  check("reload button reloads the page", await watch.until(`!window.beforeReload && ${PLAYING}`, 60));
}

const requested = process.argv.slice(2);
const unknown = requested.filter((mode) => !MODES.includes(mode));
if (unknown.length > 0) {
  console.error(`Unknown account: ${unknown.join(", ")}. Choose from ${MODES.join(", ")}.`);
  process.exit(1);
}

// Each account has its own browser, so all of them run at once. Each one's results are printed
// together when it is done.
let failures = 0;
async function runAccount(mode) {
  const lines = [];
  const started = Date.now();
  const check = (name, passed, detail) => {
    if (!passed) failures++;
    lines.push(`  ${passed ? "ok  " : "FAIL"} ${name}${!passed && detail ? ` (${detail})` : ""}`);
  };
  const screenshot = async (page, name, width, height) => {
    const folder = process.env.SCREENSHOTS;
    if (folder) await page.screenshot(join(folder, `${mode}-${name}.png`), width, height);
  };

  if (ACCOUNTS.includes(mode) && !existsSync(profilePath(mode))) {
    lines.push(`  skipped: not set up, run: npm run test:login -- ${mode}`);
    if (requested.length > 0) failures++;
  } else {
    const temporary = mode === "signed-out" && mkdtempSync(join(tmpdir(), "betteryoutube-"));
    let browser;
    try {
      browser = await openBrowser(temporary || profilePath(mode));
      await testAccount(mode, browser, check, screenshot);
    } catch (error) {
      check("test run", false, error.message);
    } finally {
      await browser?.close();
      if (temporary) rmSync(temporary, { recursive: true, force: true });
    }
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  console.log(`\n${mode} (${seconds} s)\n${lines.join("\n")}`);
}

await Promise.all((requested.length > 0 ? requested : MODES).map(runAccount));
process.exit(failures > 0 ? 1 : 0);
