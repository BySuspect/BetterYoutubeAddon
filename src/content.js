"use strict";

async function applySettings() {
  const settings = await loadSettings();
  for (const { id } of FEATURES) {
    document.documentElement.toggleAttribute(`data-by-${id}`, settings[id]);
  }
}

// Apply popup changes to open tabs without a reload.
browser.storage.local.onChanged.addListener(applySettings);
applySettings();
