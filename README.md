# BetterYoutube

[Türkçe](README.tr.md)

A Firefox extension that customizes YouTube. Requires Firefox 142 or newer.

## Features

Toggle them from the toolbar popup. All of them are off by default.

- **Hide Shorts**: removes Shorts from the sidebar, feeds and search results.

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
| `src/popup/` | Toolbar popup |

To add a CSS-only feature, add an entry to `src/features.js` and a rule scoped to
`html[data-by-<id>]` in `src/content.css`. The popup toggle appears by itself.
