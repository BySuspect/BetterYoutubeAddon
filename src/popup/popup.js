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

function createFeatureRow({ id, label }) {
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
  row.append(name, toggle);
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

function showSettings(open) {
  byId("home").hidden = open;
  byId("settings").hidden = !open;
  byId(open ? "close-settings" : "open-settings").focus();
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
  byId("open-settings").addEventListener("click", () => showSettings(true));
  byId("close-settings").addEventListener("click", () => showSettings(false));

  for (const [code, name] of Object.entries(LANGUAGES)) {
    byId("language").add(new Option(name, code));
  }
  bindSelect("theme", "theme", theme, applyTheme);
  bindSelect("language", "language", settings.language, applyLanguage);
  bindSelect("mode", "modeOverride", settings.modeOverride, applyMode);

  const developerMode = byId("developer-mode");
  developerMode.checked = settings.developerMode;
  developerMode.addEventListener("change", () => {
    save("developerMode", developerMode.checked);
    applyMode();
  });

  // A YouTube tab may detect the account while the popup is open.
  browser.storage.local.onChanged.addListener(({ account }) => {
    if (!account) return;
    settings.account = account.newValue;
    applyMode();
  });

  applyMode();
  await applyLanguage(settings.language);
}

init();
