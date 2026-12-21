"use strict";

// The account modes. YouTube differs between them, so a feature can be limited to some of them.
const SIGNED_OUT = "signed-out";
const FREE = "free";
const PREMIUM = "premium";

// Every feature the extension offers, grouped by the part of YouTube it changes and all on by
// default. Shared by the content script and the popup.
// While a feature is on, <html> carries a `data-by-<id>` attribute that content.css and the page
// scripts look for. `label` is a message key in _locales. `modes` lists the account modes a
// feature makes sense in; without it, the feature works in all of them. `view` adds a button that
// opens that screen of the popup while the feature is on.
const FEATURE_GROUPS = [
  {
    label: "groupHome",
    features: [
      { id: "hide-home-feed", label: "featureHideHomeFeed", modes: [FREE, PREMIUM] },
      { id: "restore-home-feed", label: "featureRestoreHomeFeed", modes: [SIGNED_OUT] },
      { id: "hide-home-ads", label: "featureHideHomeAds", modes: [SIGNED_OUT, FREE] },
    ],
  },
  {
    label: "groupMenu",
    features: [
      { id: "hide-menu-shorts", label: "featureHideMenuShorts" },
      { id: "hide-menu-lists", label: "featureHideMenuLists" },
      { id: "hide-menu-account-links", label: "featureHideMenuAccountLinks", modes: [SIGNED_OUT] },
      { id: "hide-menu-sign-in", label: "featureHideMenuSignIn", modes: [SIGNED_OUT] },
      { id: "hide-menu-explore", label: "featureHideMenuExplore" },
      { id: "hide-menu-more", label: "featureHideMenuMore" },
      { id: "hide-menu-settings", label: "featureHideMenuSettings", modes: [FREE, PREMIUM] },
      { id: "hide-menu-report", label: "featureHideMenuReport" },
      { id: "hide-menu-footer", label: "featureHideMenuFooter" },
    ],
  },
  {
    label: "groupWatch",
    features: [
      { id: "speed-up-ads", label: "featureSpeedUpAds", modes: [SIGNED_OUT, FREE] },
      { id: "theater-mode", label: "featureTheaterMode" },
      { id: "resume-videos", label: "featureResumeVideos", view: "saved-videos" },
      { id: "hide-watch-ads", label: "featureHideWatchAds", modes: [SIGNED_OUT, FREE] },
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
  enabled: true, // the switch for the whole extension
  theme: null, // null follows the system until the user picks one
  language: "auto",
  account: null, // the mode last detected on YouTube, null until then
  developerMode: false,
  modeOverride: "auto", // only used in developer mode
  ...Object.fromEntries(FEATURES.map(({ id }) => [id, true])),
};

function loadSettings() {
  return browser.storage.local.get(DEFAULT_SETTINGS);
}

function getMode({ account, developerMode, modeOverride }) {
  return developerMode && modeOverride !== "auto" ? modeOverride : account;
}

// While the mode is still unknown, every feature is available.
function isAvailable({ modes }, mode) {
  return !modes || mode === null || modes.includes(mode);
}
