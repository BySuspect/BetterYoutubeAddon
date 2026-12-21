"use strict";

// hide-menu-lists: in some layouts (seen with Premium) YouTube shows You and Subscriptions as
// section headings, without icons and with an arrow. Without their lists they should look like
// the other links, so the heading mark is taken off while the switch is on, and put back after.
(() => {
  const ENABLED = "data-by-hide-menu-lists";
  const TAKEN = "data-by-was-header";
  const HEADINGS = 'ytd-guide-entry-renderer#header-entry:has(> a:is([href="/feed/you"], [href="/feed/subscriptions"]))';
  const root = document.documentElement;

  function update() {
    const on = root.hasAttribute(ENABLED);
    for (const entry of document.querySelectorAll(HEADINGS)) {
      if (on && entry.hasAttribute("is-header")) {
        entry.removeAttribute("is-header");
        entry.setAttribute(TAKEN, "");
      } else if (!on && entry.hasAttribute(TAKEN)) {
        entry.removeAttribute(TAKEN);
        entry.setAttribute("is-header", "");
      }
    }
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    // Not requestAnimationFrame: it never runs in a tab that is not on screen.
    setTimeout(() => {
      queued = false;
      update();
    });
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["is-header", ENABLED] });
})();
