"use strict";

// speed-up-ads and theater-mode: runs in the page's own world, next to YouTube's player.
(() => {
  const SPEED_UP_ADS = "data-by-speed-up-ads";
  const THEATER_MODE = "data-by-theater-mode";
  const AD_RATE = 16; // the fastest rate browsers accept
  const SKIP_BUTTONS = ".ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern";

  const root = document.documentElement;

  // ---- Ads ----
  // Ads and videos share one <video>, so the viewer's own sound and speed are put back afterwards.

  let inAd = false;
  let viewer = { muted: false, rate: 1 };

  function handleAds(player) {
    const video = player.querySelector("video");
    if (!video) return;

    if (root.hasAttribute(SPEED_UP_ADS) && player.classList.contains("ad-showing")) {
      if (!inAd) {
        inAd = true;
        viewer.muted = video.muted;
      }
      video.muted = true;
      if (video.playbackRate !== AD_RATE) video.playbackRate = AD_RATE;
      // YouTube ignores clicks made by scripts, so jump to the end once skipping is allowed.
      const canSkip = [...player.querySelectorAll(SKIP_BUTTONS)].some((button) => button.offsetHeight > 0);
      if (canSkip && video.currentTime < video.duration) video.currentTime = video.duration;
    } else if (inAd) {
      inAd = false;
      video.muted = viewer.muted;
      if (video.playbackRate === AD_RATE) video.playbackRate = viewer.rate;
    } else {
      viewer.rate = video.playbackRate;
    }
  }

  // The class change catches an ad before it makes a sound. The media events catch the player
  // resetting sound or speed between two ads, and the skip button appearing.
  const watchedPlayers = new WeakSet();
  const playerObserver = new MutationObserver(([{ target }]) => handleAds(target));

  function onMediaEvent({ target }) {
    const player = target.closest?.("#movie_player");
    if (!player) return;
    if (!watchedPlayers.has(player)) {
      watchedPlayers.add(player);
      playerObserver.observe(player, { attributeFilter: ["class"] });
    }
    handleAds(player);
  }

  // Media events do not bubble, but they can be captured.
  for (const type of ["loadstart", "loadedmetadata", "playing", "timeupdate", "ratechange", "volumechange"]) {
    document.addEventListener(type, onMediaEvent, true);
  }

  // ---- Theater mode ----
  // Applied once per video, so leaving theater mode by hand lasts until the next video.

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let theaterRun = 0;

  async function enterTheaterMode() {
    const run = ++theaterRun;
    for (let attempt = 0; attempt < 40; attempt++) {
      if (run !== theaterRun || !root.hasAttribute(THEATER_MODE)) return;
      if (location.pathname !== "/watch") return;

      const page = document.querySelector("ytd-watch-flexy");
      if (page?.hasAttribute("theater") || page?.hasAttribute("fullscreen")) return;
      document.querySelector("#movie_player .ytp-size-button")?.click();
      await sleep(250);
    }
  }

  document.addEventListener("yt-navigate-finish", enterTheaterMode);
  new MutationObserver(enterTheaterMode).observe(root, { attributeFilter: [THEATER_MODE] });
})();
