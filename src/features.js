"use strict";

// Every feature the extension offers, grouped by the part of YouTube it changes and all on by
// default. Shared by the content script and the popup.
// While a feature is on, <html> carries a `data-by-<id>` attribute that content.css and the page
// scripts look for. `label` is a message key in _locales.
const FEATURE_GROUPS = [
  {
    label: "groupHome",
    features: [
      { id: "hide-home-feed", label: "featureHideHomeFeed" },
      { id: "restore-home-feed", label: "featureRestoreHomeFeed" },
      { id: "hide-home-ads", label: "featureHideHomeAds" },
    ],
  },
  {
    label: "groupMenu",
    features: [
      { id: "hide-menu-shorts", label: "featureHideMenuShorts" },
      { id: "hide-menu-sign-in", label: "featureHideMenuSignIn" },
      { id: "hide-menu-explore", label: "featureHideMenuExplore" },
      { id: "hide-menu-more", label: "featureHideMenuMore" },
      { id: "hide-menu-settings", label: "featureHideMenuSettings" },
      { id: "hide-menu-report", label: "featureHideMenuReport" },
      { id: "hide-menu-footer", label: "featureHideMenuFooter" },
    ],
  },
  {
    label: "groupWatch",
    features: [
      { id: "speed-up-ads", label: "featureSpeedUpAds" },
      { id: "theater-mode", label: "featureTheaterMode" },
      { id: "hide-watch-ads", label: "featureHideWatchAds" },
    ],
  },
  {
    label: "groupGeneral",
    features: [
      { id: "hide-shorts", label: "featureHideShorts" },
      { id: "hide-promos", label: "featureHidePromos" },
    ],
  },
];

const FEATURES = FEATURE_GROUPS.flatMap(({ features }) => features);

const DEFAULT_SETTINGS = {
  theme: null, // null follows the system until the user picks one
  language: "auto",
  ...Object.fromEntries(FEATURES.map(({ id }) => [id, true])),
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}
