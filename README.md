# BetterYoutube

[Türkçe](README.tr.md)

A Firefox extension that customizes YouTube. Requires Firefox 142 or newer.

## Features

Toggle them from the toolbar popup. All of them are on by default.

- **Hide home page recommendations**: removes the recommended videos from the home page.
- **Bring back recommendations when signed out**: YouTube leaves the home page empty without an
  account. This fills it with videos from its Music, Gaming, Sports and News pages. It does
  nothing while you are signed in, and takes priority over the switch above.
- **Hide Shorts**: removes Shorts from the sidebar, feeds and search results.
- **Simplify the side menu**: removes the sign-in prompt, Shorts, Explore, More from YouTube,
  the Settings and Report history section, and the footer links. Your own subscriptions and lists
  stay.

## Settings

The gear button in the popup holds:

- **Theme**: light or dark. Follows the system until you pick one.
- **Language**: English or Turkish. Follows the browser by default and falls back to English.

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
| `src/popup/` | Toolbar popup: feature switches and settings |
| `src/_locales/` | Translations |

To add a CSS-only feature, add an entry to `src/features.js`, its label to every file in
`src/_locales/`, and a rule scoped to `html[data-by-<id>]` in `src/content.css`. The popup
switch appears by itself.

To add a language, create `src/_locales/<code>/messages.json` and list it in
`src/popup/i18n.js`.
