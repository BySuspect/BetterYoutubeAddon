// Drives a headless Firefox with the extension installed, over WebDriver BiDi.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FIREFOX, prepareProfile } from "./profiles.mjs";

const SOURCE = fileURLToPath(new URL("../src", import.meta.url));
const EXTENSION_HOST = "11111111-2222-4333-8444-555555555555";
const TIMEOUT = 30_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function waitForAddress(firefox) {
  return new Promise((resolve, reject) => {
    let output = "";
    firefox.stderr.on("data", (data) => {
      output += data;
      const address = output.match(/WebDriver BiDi listening on (ws:\S+)/)?.[1];
      if (address) resolve(address);
    });
    firefox.on("error", reject);
    firefox.on("exit", () => reject(new Error("Firefox closed early. Is its profile in use?")));
    setTimeout(() => reject(new Error("Firefox did not start in 30 s. Is its profile in use?")), 30_000);
  });
}

async function connect(address) {
  const socket = new WebSocket(`${address}/session`);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  const pending = new Map();
  let lastId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.type === "error") request.reject(new Error(`${message.error}: ${message.message}`));
    else request.resolve(message.result);
  };
  // A command whose page goes away may never be answered, so none waits longer than this.
  return (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`${method} got no answer in ${TIMEOUT / 1000} s`));
      }, TIMEOUT);
      const done = (settle) => (value) => {
        clearTimeout(timer);
        settle(value);
      };
      pending.set(id, { resolve: done(resolve), reject: done(reject) });
      socket.send(JSON.stringify({ id, method, params }));
    });
}

class Page {
  constructor(send, context) {
    this.send = send;
    this.context = context;
  }

  async goto(url) {
    await this.send("browsingContext.navigate", { context: this.context, url, wait: "interactive" });
  }

  // Runs an expression in the page. Its result has to be a string, number or boolean.
  async run(expression) {
    const answer = await this.send("script.evaluate", {
      expression,
      target: { context: this.context },
      awaitPromise: true,
    });
    if (answer.type !== "success") throw new Error(`${answer.exceptionDetails.text} in: ${expression}`);
    return answer.result.value;
  }

  // Waits until an expression is true. Pages may reload meanwhile, so errors count as "not yet".
  async until(expression, seconds = 15) {
    const end = Date.now() + seconds * 1000;
    do {
      if (await this.run(`!!(${expression})`).catch(() => false)) return true;
      await sleep(100);
    } while (Date.now() < end);
    return false;
  }

  // Rests a real pointer on an element, so the page sees a hover.
  async hover(selector) {
    const box = JSON.parse(await this.run(`JSON.stringify(document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect())`));
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);
    for (let step = 0; step < 6; step++) {
      await this.send("input.performActions", {
        context: this.context,
        actions: [{ type: "pointer", id: "mouse", actions: [{ type: "pointerMove", x: x + (step % 2), y }] }],
      });
      await sleep(300);
    }
  }

  async screenshot(file, width, height) {
    const clip = width && { type: "box", x: 0, y: 0, width, height };
    const { data } = await this.send("browsingContext.captureScreenshot", {
      context: this.context,
      ...(clip && { clip }),
    });
    writeFileSync(file, Buffer.from(data, "base64"));
  }
}

export async function openBrowser(profile) {
  const manifest = JSON.parse(readFileSync(`${SOURCE}/manifest.json`, "utf8"));
  const id = manifest.browser_specific_settings.gecko.id;
  prepareProfile(profile, {
    "browser.aboutwelcome.enabled": false,
    "extensions.webextensions.uuids": JSON.stringify({ [id]: EXTENSION_HOST }),
    "media.autoplay.default": 0,
    "media.volume_scale": "0.0",
    // A run that was stopped looks like a crash. Firefox would then restart to offer safe mode,
    // which a headless browser can never answer.
    "toolkit.startup.max_resumed_crashes": -1,
  });

  const firefox = spawn(
    FIREFOX,
    ["--headless", "--no-remote", "--profile", profile, "--width", "1500", "--height", "1000"].concat(
      ["--remote-debugging-port", "0", "--remote-allow-system-access"],
    ),
    {
      env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: "1" },
      stdio: ["ignore", "ignore", "pipe"],
    },
  );
  const closed = new Promise((resolve) => firefox.once("close", resolve));
  const close = async () => {
    firefox.kill();
    await closed;
  };

  try {
    const send = await connect(await waitForAddress(firefox));
    await send("session.new", { capabilities: {} });
    await send("webExtension.install", { extensionData: { type: "path", path: SOURCE } });

    const newPage = async (url) => {
      const { context } = await send("browsingContext.create", { type: "tab" });
      const page = new Page(send, context);
      if (url) await page.goto(url);
      return page;
    };

    // Only the browser's own window may open extension pages.
    const openPopup = async () => {
      const { contexts } = await send("browsingContext.getTree", { "moz:scope": "chrome" });
      const browserWindow = new Page(send, contexts.find(({ url }) => url.includes("browser.xhtml")).context);
      await browserWindow.run(`gBrowser.addTrustedTab("moz-extension://${EXTENSION_HOST}/popup/popup.html"), 1`);
      for (let attempt = 0; attempt < 100; attempt++) {
        const tree = await send("browsingContext.getTree");
        const tab = tree.contexts.find(({ url }) => url.startsWith("moz-extension:"));
        if (tab) return new Page(send, tab.context);
        await sleep(100);
      }
      throw new Error("The popup did not open");
    };

    return { newPage, openPopup, close };
  } catch (error) {
    await close();
    throw error;
  }
}
