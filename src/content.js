"use strict";

const ACCOUNT = "data-by-account"; // set by account.js
const root = document.documentElement;
let settings = null;

function applySettings() {
  if (!settings) return;
  // This tab's own account wins over the stored one, which may come from another tab.
  const account = root.getAttribute(ACCOUNT) ?? settings.account;
  const mode = getMode({ ...settings, account });
  for (const feature of FEATURES) {
    const enabled = settings.enabled && settings[feature.id] && isAvailable(feature, mode);
    root.toggleAttribute(`data-by-${feature.id}`, enabled);
  }
}

async function refresh() {
  settings = await loadSettings();
  applySettings();
}

// Apply popup changes to open tabs without a reload. Saved video positions are not settings.
browser.storage.local.onChanged.addListener((changes) => {
  if (Object.keys(changes).some((key) => !key.startsWith(RESUME_PREFIX))) refresh();
});

new MutationObserver(() => {
  applySettings();
  browser.storage.local.set({ account: root.getAttribute(ACCOUNT) });
}).observe(root, { attributeFilter: [ACCOUNT] });

refresh();
