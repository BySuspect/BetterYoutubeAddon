"use strict";

const byId = (id) => document.getElementById(id);

function save(key, value) {
  return browser.storage.local.set({ [key]: value });
}

function createFeatureRow({ id, label }, enabled) {
  const name = document.createElement("span");
  name.dataset.i18n = label;

  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.className = "switch";
  toggle.id = id;
  toggle.setAttribute("role", "switch");
  toggle.checked = enabled;
  toggle.addEventListener("change", () => save(id, toggle.checked));

  const row = document.createElement("label");
  row.className = "row";
  row.append(name, toggle);
  return row;
}

function createFeatureGroup({ label, features }, settings) {
  const title = document.createElement("h2");
  title.id = label;
  title.dataset.i18n = label;

  const group = document.createElement("section");
  group.className = "group";
  group.setAttribute("aria-labelledby", label);
  group.append(title, ...features.map((feature) => createFeatureRow(feature, settings[feature.id])));
  return group;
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

async function init() {
  const settings = await loadSettings();
  const systemTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const theme = settings.theme ?? systemTheme;
  applyTheme(theme);

  byId("features").append(
    ...FEATURE_GROUPS.map((group) => createFeatureGroup(group, settings)),
  );
  byId("version").textContent = `v${browser.runtime.getManifest().version}`;
  byId("open-settings").addEventListener("click", () => showSettings(true));
  byId("close-settings").addEventListener("click", () => showSettings(false));

  const themeSelect = byId("theme");
  themeSelect.value = theme;
  themeSelect.addEventListener("change", () => {
    applyTheme(themeSelect.value);
    save("theme", themeSelect.value);
  });

  const languageSelect = byId("language");
  for (const [code, name] of Object.entries(LANGUAGES)) {
    languageSelect.add(new Option(name, code));
  }
  languageSelect.value = settings.language;
  languageSelect.addEventListener("change", () => {
    applyLanguage(languageSelect.value);
    save("language", languageSelect.value);
  });

  await applyLanguage(settings.language);
}

init();
