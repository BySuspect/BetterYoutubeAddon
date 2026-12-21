"use strict";

// resume-videos: saves where each video was left and continues from there next time.
(() => {
  const ENABLED = "data-by-resume-videos";
  const SAVE_EVERY = 3000;
  const MIN_TIME = 5; // the first seconds are not worth saving
  const END_MARGIN = 20; // this close to the end counts as watched
  const END_RATIO = 0.97;

  const root = document.documentElement;
  let current = { id: null, state: "new", lastSave: 0 };

  const isNearEnd = (time, duration) =>
    time >= duration - END_MARGIN || time / duration >= END_RATIO;

  // The id of the video in the main player, once the player has really loaded it.
  // Shorts, live streams and ads are left alone.
  function findVideo(player) {
    if (location.pathname !== "/watch") return null;
    if (player.classList.contains("ad-showing")) return null;
    const id = new URLSearchParams(location.search).get("v");
    const data = player.wrappedJSObject?.getVideoData?.();
    if (!id || data?.video_id !== id || data.isLive) return null;
    return { id, title: data.title };
  }

  function seek(player, video, time) {
    const api = player.wrappedJSObject;
    if (typeof api?.seekTo === "function") api.seekTo(time, true);
    else video.currentTime = time;
  }

  async function restore(player, video, id) {
    const params = new URLSearchParams(location.search);
    const entry = params.has("t") || params.has("start") ? null : await getResume(id);
    if (entry && entry.time >= MIN_TIME && !isNearEnd(entry.time, video.duration)) {
      seek(player, video, entry.time);
      // YouTube may jump to its own saved position right after, so check once more.
      setTimeout(() => {
        if (current.id === id && video.currentTime < entry.time - 10) seek(player, video, entry.time);
      }, 1500);
    }
    if (current.id === id) {
      current.state = "ready";
      current.lastSave = Date.now();
    }
  }

  function save(video, found, force) {
    const now = Date.now();
    if (!force && now - current.lastSave < SAVE_EVERY) return;
    current.lastSave = now;

    const { currentTime: time, duration } = video;
    if (time < MIN_TIME || isNearEnd(time, duration)) {
      current.removing = true;
      removeResume(found.id);
      return;
    }
    saveResume({
      id: found.id,
      title: found.title || document.title,
      time: Math.floor(time),
      duration: Math.floor(duration),
      updatedAt: now,
    });
  }

  function onMediaEvent({ target: video, type }) {
    const player = video.closest?.("#movie_player");
    if (!player || !root.hasAttribute(ENABLED)) return;
    const found = findVideo(player);
    if (!found || !Number.isFinite(video.duration) || video.duration <= 0) return;

    if (found.id !== current.id) current = { id: found.id, state: "new", lastSave: 0 };
    if (current.state === "new") {
      current.state = "restoring";
      restore(player, video, found.id);
    } else if (current.state === "ready") {
      save(video, found, type === "pause" || type === "seeked");
    }
  }

  // A video deleted from the popup stays deleted while it is open, until it is loaded again.
  browser.storage.local.onChanged.addListener((changes) => {
    const change = current.id && changes[resumeKey(current.id)];
    if (!change || "newValue" in change) return;
    if (current.removing) current.removing = false;
    else current.state = "deleted";
  });

  // Media events do not bubble, but they can be captured.
  for (const type of ["loadedmetadata", "playing", "timeupdate", "pause", "seeked"]) {
    document.addEventListener(type, onMediaEvent, true);
  }
})();
