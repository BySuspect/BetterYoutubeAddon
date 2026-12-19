"use strict";

// restore-home-feed: runs in the page's own world, because it hands data to YouTube's elements.
// Signed-out visitors get an empty home page with a "start watching" notice. This fills it with
// videos from YouTube's public topic pages, rendered by YouTube's own grid.
(() => {
  const ENABLED = "data-by-restore-home-feed";
  const RESTORED = "data-by-restored";
  const TOPIC_PAGES = [
    "UC-9-kyTW8ZkZNDHQJ6FgpwQ", // Music
    "UCOpNcN46UbXVtpKMrmU4Abg", // Gaming
    "UCEgdi0XIXXZ-qJOFPf4JSKw", // Sports
    "UCYfdidRxbB8Qhf0Nx7ioOYw", // News
  ];
  const VIDEOS_PER_TOPIC = 24;

  const root = document.documentElement;
  let feed = null;

  // Returns [video id, grid content] for a regular video, undefined for Shorts and the rest.
  function readVideo({ richItemRenderer, videoCardRenderer }) {
    const content = richItemRenderer?.content;
    const lockup = content?.lockupViewModel;
    if (lockup?.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") return [lockup.contentId, content];

    // The Gaming page uses a card type the grid cannot show, with nearly the same fields.
    const video =
      content?.videoRenderer ??
      (videoCardRenderer && {
        ...videoCardRenderer,
        ownerText: videoCardRenderer.bylineText,
        shortBylineText: videoCardRenderer.bylineText,
        longBylineText: videoCardRenderer.bylineText,
        shortViewCountText: videoCardRenderer.metadataText,
      });
    if (video?.navigationEndpoint?.watchEndpoint) return [video.videoId, { videoRenderer: video }];
  }

  function findVideos(node, found = new Map()) {
    if (!node || typeof node !== "object") return found;
    const video = readVideo(node);
    if (video) {
      found.set(video[0], { richItemRenderer: { content: video[1] } });
    } else {
      for (const child of Object.values(node)) findVideos(child, found);
    }
    return found;
  }

  async function fetchTopic(browseId) {
    const response = await fetch("/youtubei/v1/browse?prettyPrint=false", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: window.ytcfg.get("INNERTUBE_CONTEXT"), browseId }),
    });
    if (!response.ok) throw new Error(`Topic page ${browseId}: ${response.status}`);
    return [...findVideos(await response.json())].slice(0, VIDEOS_PER_TOPIC);
  }

  // Takes one video from each topic in turn, so the page starts with a mix.
  async function fetchFeed() {
    const results = await Promise.allSettled(TOPIC_PAGES.map(fetchTopic));
    const topics = results.map((result) => result.value ?? []);
    const videos = new Map();
    for (let i = 0; i < VIDEOS_PER_TOPIC; i++) {
      for (const topic of topics) {
        if (topic[i]) videos.set(...topic[i]);
      }
    }
    return [...videos.values()];
  }

  function findHomeGrid() {
    return document.querySelector('ytd-browse[page-subtype="home"] ytd-rich-grid-renderer');
  }

  function isEmptyFeed(data) {
    return (
      data?.contents?.some((item) => item.richSectionRenderer?.content?.feedNudgeRenderer) &&
      !data.contents.some((item) => item.richItemRenderer)
    );
  }

  async function update() {
    const grid = findHomeGrid();
    if (!grid) return;

    if (!root.hasAttribute(ENABLED)) {
      // Once scrolled, the grid ignores new data, so only a reload clears the videos.
      if (grid.hasAttribute(RESTORED) && location.pathname === "/") location.reload();
      return;
    }

    if (window.ytcfg?.get("LOGGED_IN") !== false || !isEmptyFeed(grid.data)) return;

    feed ??= fetchFeed();
    const contents = await feed;
    if (contents.length === 0) {
      feed = null; // try again on the next visit
      return;
    }
    // The page or the setting may have changed while the videos were loading.
    if (!root.hasAttribute(ENABLED) || findHomeGrid() !== grid || !isEmptyFeed(grid.data)) return;

    grid.setAttribute(RESTORED, "");
    grid.data = { ...grid.data, contents };
  }

  document.addEventListener("yt-navigate-finish", update);
  document.addEventListener("yt-page-data-updated", update);
  new MutationObserver(update).observe(root, { attributeFilter: [ENABLED] });
})();
