"use strict";

// Every feature the extension offers, all on by default. Shared by the content script and the popup.
// While a feature is on, <html> carries a `data-by-<id>` attribute that content.css targets.
// `label` is a message key in _locales.
const FEATURES = [
  {
    id: "hide-home-feed",
    label: "featureHideHomeFeed",
  },
  {
    id: "restore-home-feed",
    label: "featureRestoreHomeFeed",
  },
  {
    id: "hide-shorts",
    label: "featureHideShorts",
  },
  {
    id: "simplify-menu",
    label: "featureSimplifyMenu",
  },
];

const DEFAULT_SETTINGS = {
  theme: null, // null follows the system until the user picks one
  language: "auto",
  ...Object.fromEntries(FEATURES.map(({ id }) => [id, true])),
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}
