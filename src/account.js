"use strict";

// Detects the account mode and leaves it on <html> for content.js. Runs in the page's own world,
// because YouTube keeps its state there. Switching accounts always loads a new page.
(() => {
  function isPremium() {
    const logo =
      document.querySelector("ytd-topbar-logo-renderer")?.data ??
      window.ytInitialData?.topbar?.desktopTopbarRenderer?.logo?.topbarLogoRenderer;
    const icon = logo?.iconImage?.iconType;
    return icon && icon.includes("PREMIUM");
  }

  function detect() {
    const signedIn = window.ytcfg?.get("LOGGED_IN");
    if (signedIn === undefined) return;

    const premium = signedIn && isPremium();
    if (premium === undefined) return;
    document.documentElement.setAttribute(
      "data-by-account",
      !signedIn ? "signed-out" : premium ? "premium" : "free",
    );
  }

  document.addEventListener("DOMContentLoaded", detect);
  document.addEventListener("yt-navigate-finish", detect);
})();
