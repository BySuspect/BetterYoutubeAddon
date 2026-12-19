"use strict";

// Every feature the extension offers. Shared by the content script and the popup.
// While a feature is on, <html> carries a `data-by-<id>` attribute that content.css targets.
const FEATURES = [
  {
    id: "hide-shorts",
    label: "Hide Shorts",
    default: false,
  },
];

const DEFAULT_SETTINGS = Object.fromEntries(
  FEATURES.map((feature) => [feature.id, feature.default]),
);

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}
