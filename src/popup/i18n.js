"use strict";

// browser.i18n cannot switch language at runtime, so the popup reads _locales itself.
const LANGUAGES = { en: "English", tr: "Türkçe" };
const FALLBACK_LANGUAGE = "en";

let messages = {};

function resolveLanguage(setting) {
  const code = setting === "auto" ? browser.i18n.getUILanguage().split("-")[0] : setting;
  return code in LANGUAGES ? code : FALLBACK_LANGUAGE;
}

async function loadLanguage(setting) {
  const language = resolveLanguage(setting);
  const response = await fetch(browser.runtime.getURL(`_locales/${language}/messages.json`));
  messages = await response.json();
  document.documentElement.lang = language;
}

function translate(key) {
  return messages[key]?.message ?? key;
}
