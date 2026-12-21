"use strict";

const ACCOUNT_LABELS = {
  [SIGNED_OUT]: "modeSignedOut",
  [FREE]: "modeFree",
  [PREMIUM]: "modePremium",
};

const byId = (id) => document.getElementById(id);
let settings;

function save(key, value) {
  settings[key] = value;
  return browser.storage.local.set({ [key]: value });
}

function setText(element, key) {
  element.dataset.i18n = key;
  element.textContent = translate(key);
}

function createFeatureRow({ id, label, view }) {
  const name = document.createElement("span");
  name.dataset.i18n = label;

  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.className = "switch";
  toggle.id = id;
  toggle.setAttribute("role", "switch");
  toggle.checked = settings[id];
  toggle.addEventListener("change", () => save(id, toggle.checked));

  const row = document.createElement("label");
  row.className = "row";
  row.append(name);
  if (view) {
    const open = document.createElement("button");
    open.type = "button";
    open.className = "icon-button view-button";
    open.dataset.i18nLabel = byId(view).querySelector("h1").dataset.i18n;
    open.hidden = !toggle.checked;
    open.addEventListener("click", (event) => {
      event.preventDefault(); // keep the click from reaching the switch
      showView(view);
    });
    toggle.addEventListener("change", () => (open.hidden = !toggle.checked));
    row.append(open);
  }
  row.append(toggle);
  return row;
}

function createFeatureGroup({ label, features }) {
  const title = document.createElement("summary");
  title.dataset.i18n = label;

  const group = document.createElement("details");
  group.name = "feature-group"; // opening one closes the others
  group.append(title, ...features.map(createFeatureRow));
  return group;
}

// Shows what the current account mode has to offer.
function applyMode() {
  const mode = getMode(settings);
  for (const feature of FEATURES) {
    byId(feature.id).closest(".row").hidden = !isAvailable(feature, mode);
  }
  byId("mode-row").hidden = !settings.developerMode;
  setText(byId("account"), ACCOUNT_LABELS[mode] ?? "modeUnknown");
  applyEnabled();
}

// While the whole extension is off, its features are shown dimmed and cannot be changed.
function applyEnabled() {
  byId("enabled").checked = settings.enabled;
  byId("home-main").inert = !settings.enabled;
  byId("home-main").classList.toggle("off", !settings.enabled);
}

async function applyLanguage(setting) {
  await loadLanguage(setting);
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = translate(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-label]")) {
    const text = translate(element.dataset.i18nLabel);
    element.title = text;
    element.setAttribute("aria-label", text);
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

const VIEWS = ["home", "settings", "saved-videos"];

// Tabs opened before the extension was installed or updated only get its changes after a reload.
async function reloadPage() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab) await browser.tabs.reload(tab.id);
  window.close();
}

function showView(name) {
  for (const view of VIEWS) byId(view).hidden = view !== name;
  if (name === "saved-videos") renderSavedVideos();
  byId(name).querySelector("header button, footer button")?.focus();
}

function formatTime(seconds) {
  const pad = (number) => String(number).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = pad(seconds % 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

function formatAge(time) {
  const format = new Intl.RelativeTimeFormat(document.documentElement.lang, { numeric: "auto" });
  const minutes = Math.round((time - Date.now()) / 60000);
  if (minutes > -60) return format.format(minutes, "minute");
  if (minutes > -1440) return format.format(Math.round(minutes / 60), "hour");
  return format.format(Math.round(minutes / 1440), "day");
}

async function renderSavedVideos() {
  const videos = await listResumes();
  const items = videos.map((video) => {
    const link = document.createElement("a");
    link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;
    link.target = "_blank";
    link.textContent = video.title;
    link.title = video.title;

    const meta = document.createElement("div");
    meta.className = "saved-meta";
    meta.textContent = `${formatTime(video.time)} / ${formatTime(video.duration)} · ${formatAge(video.updatedAt)}`;

    const text = document.createElement("div");
    text.className = "saved-text";
    text.append(link, meta);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-button delete-button";
    remove.title = translate("deleteVideo");
    remove.setAttribute("aria-label", `${translate("deleteVideo")}: ${video.title}`);
    remove.addEventListener("click", () => removeResume(video.id));

    const item = document.createElement("li");
    item.dataset.id = video.id;
    item.append(text, remove);
    return item;
  });
  byId("saved-list").replaceChildren(...items);
  byId("saved-empty").hidden = items.length > 0;
}

function bindSelect(id, key, value, apply) {
  const select = byId(id);
  select.value = value;
  select.addEventListener("change", () => {
    save(key, select.value);
    apply(select.value);
  });
}

async function init() {
  settings = await loadSettings();
  const systemTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const theme = settings.theme ?? systemTheme;
  applyTheme(theme);

  byId("features").append(...FEATURE_GROUPS.map(createFeatureGroup));
  byId("version").textContent = `v${browser.runtime.getManifest().version}`;
  byId("open-settings").addEventListener("click", () => showView("settings"));
  byId("reload-page").addEventListener("click", reloadPage);
  for (const button of document.querySelectorAll(".back-button")) {
    button.addEventListener("click", () => showView("home"));
  }

  for (const [code, name] of Object.entries(LANGUAGES)) {
    byId("language").add(new Option(name, code));
  }
  bindSelect("theme", "theme", theme, applyTheme);
  bindSelect("language", "language", settings.language, async (language) => {
    await applyLanguage(language);
    if (!byId("saved-videos").hidden) renderSavedVideos();
  });
  bindSelect("mode", "modeOverride", settings.modeOverride, applyMode);

  byId("enabled").addEventListener("change", () => {
    save("enabled", byId("enabled").checked);
    applyEnabled();
  });

  const developerMode = byId("developer-mode");
  developerMode.checked = settings.developerMode;
  developerMode.addEventListener("change", () => {
    save("developerMode", developerMode.checked);
    applyMode();
  });

  // A YouTube tab may detect the account while the popup is open.
  browser.storage.local.onChanged.addListener((changes) => {
    if (changes.account) {
      settings.account = changes.account.newValue;
      applyMode();
    }
    const resumeChanged = Object.keys(changes).some((key) => key.startsWith(RESUME_PREFIX));
    if (resumeChanged && !byId("saved-videos").hidden) renderSavedVideos();
  });

  listResumes(); // deletes positions older than 14 days

  applyMode();
  await applyLanguage(settings.language);
}

init();
