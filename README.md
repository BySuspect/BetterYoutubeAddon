# BetterYoutube

[Türkçe](README.tr.md)

A Firefox extension that customizes YouTube. Requires Firefox 142 or newer.

## Features

Toggle them from the toolbar popup. All of them are on by default.

**Home page**

- **Hide recommendations**: removes the recommended videos.
- **Bring back recommendations when signed out**: YouTube leaves the home page empty without an
  account. This fills it with videos from its Music, Gaming, Sports and News pages. It does
  nothing while you are signed in, and takes priority over the switch above.
- **Hide sponsored content**: removes the banner on top and the sponsored cards between videos.

**Side menu**

- One switch each for Shorts, the sign-in prompt, Explore, More from YouTube, Settings and Help,
  Report history, and the footer links. Your own subscriptions and lists always stay.
- In layouts where YouTube folds Explore and More from YouTube into a "More" group, the group
  goes away too.

**Watch page**

- **Mute, black out and speed up ads**: plays video ads at 16x behind a silent black screen and
  skips them as soon as YouTube's Skip button appears. Your sound and speed come back with the video.
- **Always use theater mode**: opens every video in theater mode. Leaving it by hand lasts until
  the next video.
- **Hide sponsored content**: removes ads beside, below and on top of the video.

**Everywhere**

- **Hide Shorts in feeds and search**: removes Shorts shelves from feeds and search results.
- **Hide YouTube's own promo pop-ups**: removes pop-ups for YouTube Music, Premium and the like.

## Settings

The gear button in the popup holds:

- **Theme**: light or dark. Follows the system until you pick one.
- **Language**: English or Turkish. Follows the browser by default and falls back to English.

## Install

Download the zip from the [latest release](../../releases/latest). It is not signed, so Firefox
only loads it temporarily: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary
Add-on** and pick the zip. It is gone after Firefox restarts.

## Development

```bash
npm install     # install the tooling
npm start       # open a temporary Firefox profile with the extension loaded
npm run lint    # validate the extension
npm run build   # write the package to dist/
```

To load it by hand, open `about:debugging#/runtime/this-firefox`, choose
**Load Temporary Add-on** and pick `src/manifest.json`.

## Layout

| Path | Purpose |
| --- | --- |
| `src/manifest.json` | Extension manifest |
| `src/features.js` | Feature list and settings, shared by the page script and popup |
| `src/content.js` | Marks the YouTube page with the enabled features |
| `src/content.css` | Styles for each feature |
| `src/home-feed.js` | Fills the signed-out home page |
| `src/player.js` | Speeds up ads and turns on theater mode |
| `src/popup/` | Toolbar popup: feature switches and settings |
| `src/resources/` | Images, in one folder per place of use: `logo/`, `popup/` |
| `src/_locales/` | Translations |
| `scripts/changelog.mjs` | Builds the changelog from commit titles |
| `.github/workflows/` | Changelog and release automation |

To add a CSS-only feature, add an entry to a group in `src/features.js`, its label to every file in
`src/_locales/`, and a rule scoped to `html[data-by-<id>]` in `src/content.css`. The popup
switch appears by itself.

To add a language, create `src/_locales/<code>/messages.json` and list it in
`src/popup/i18n.js`.

## Releases

Every push to `main` updates `CHANGELOG.md`. If the version in `src/manifest.json` has no release
yet, it is also built and published as a zip.

## License

[MIT](LICENSE)
