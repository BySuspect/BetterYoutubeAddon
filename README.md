# BetterYoutube

[Türkçe](README.tr.md)

A Firefox extension that customizes YouTube. Requires Firefox 142 or newer.

## Features

Open a group in the toolbar popup to toggle its features. All of them are on by default.

The extension detects whether you are signed out, signed in, or signed in with YouTube Premium,
and only offers the features that make sense there. The popup shows the current mode next to the
version. Nothing about your account leaves the browser.

| Only in some modes | Signed out | Account | Premium |
| --- | --- | --- | --- |
| Hide recommendations | | ✓ | ✓ |
| Bring back recommendations when signed out | ✓ | | |
| Hide sponsored content, speed up ads | ✓ | ✓ | |
| Hide sign-in prompt, hide Subscriptions and You | ✓ | | |
| Hide Settings and Help | | ✓ | ✓ |

**Home page**

- **Hide recommendations**: removes the recommended videos.
- **Bring back recommendations when signed out**: YouTube leaves the home page empty without an
  account. This fills it with videos from its Music, Gaming, Sports and News pages.
- **Hide sponsored content**: removes the banner on top and the sponsored cards between videos.

**Side menu**

- **Hide Subscriptions and You** (signed out): both only ask you to sign in, so the menu keeps
  only Home.
- **Hide the lists under You and Subscriptions**: the menu keeps only Home, Subscriptions and
  You, in that order, as plain links without expand arrows. In the narrow bar, resting the pointer on
  them no longer opens their lists either. With YouTube Premium, where YouTube shows them as
  headings, they look the same as without it. History, playlists and your channels are one click
  away on those pages.
- One switch each for Shorts, the sign-in prompt, Explore, More from YouTube, Settings and Help,
  Report history, and the footer links.
- In layouts where YouTube folds Explore and More from YouTube into a "More" group, the group
  goes away too.

**Watch page**

- **Mute, black out and speed up ads**: plays video ads at 16x behind a silent black screen and
  skips them as soon as YouTube's Skip button appears. Your sound and speed come back with the video.
- **Always use theater mode**: opens every video in theater mode. Leaving it by hand lasts until
  the next video.
- **Continue videos where you left off**: saves where you stop a video and continues from there
  next time. Shorts, live streams and links with a start time are left alone. Positions are kept
  on your computer for 14 days, with no limit on how many. While the feature is on, the list
  button next to it shows the saved videos, where you can delete them one by one.
- **Hide sponsored content**: removes ads beside, below and on top of the video.

**Everywhere**

- **Hide Shorts in feeds and search**: removes Shorts shelves from feeds and search results.
- **Hide YouTube's own promo pop-ups and surveys**: removes pop-ups for YouTube Music, Premium
  and the like, and surveys such as "How are your recommendations today?".

## Settings

The switch next to the name at the top of the popup turns the whole extension off and on. While
it is off, YouTube looks as it does without the extension, and your choices for each feature are
kept for when you turn it back on.

The gear button in the popup holds:

- **Theme**: light or dark. Follows the system until you pick one.
- **Language**: English or Turkish. Follows the browser by default and falls back to English.
- **Developer mode**: adds a mode choice to the top of the popup, to try the features of another
  account mode. It does not change which account YouTube sees.

Next to the gear, the reload button reloads the current page. YouTube tabs that were open before
the extension was installed or updated only get its features after a reload.

## Install

Open the `.xpi` file of the [latest release](../../releases/latest) in Firefox and confirm.
It is signed by Mozilla, so it stays installed, and Firefox updates it from this repository by
itself.

A release without an `.xpi` only has an unsigned zip, which Firefox loads temporarily: open
`about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick the zip.

## Development

```bash
npm install     # install the tooling
npm run help    # list every command
npm start       # open a temporary Firefox profile with the extension loaded
npm run lint    # validate the extension
npm run build   # write the package to dist/
npm run sign    # have Mozilla sign it, see Releases
npm test        # check the extension on the real YouTube
```

To load it by hand, open `about:debugging#/runtime/this-firefox`, choose
**Load Temporary Add-on** and pick `src/manifest.json`.

### Test accounts

`npm test` runs in headless Firefox, one browser per account mode, all at once (about half a
minute). Without any setup it covers the
signed-out mode. For the other two, sign in once by hand in the window these commands open, then
close it:

```bash
npm run test:login -- free
npm run test:login -- premium
```

The sign-ins stay in Firefox profiles under `~/.local/share/betteryoutube-tests/`, outside the
repository. Anyone with those folders can use the accounts, so never share them. The tests play a
video, which shows up in the account's watch history. To test one mode, name it:
`npm test -- premium`.

`npm start -- free` and `npm start -- premium` open Firefox with the extension and a copy of that
account's profile, so you are signed in. The copy is thrown away when Firefox closes.

## Layout

| Path | Purpose |
| --- | --- |
| `src/manifest.json` | Extension manifest |
| `src/features.js` | Feature list and settings, shared by the page script and popup |
| `src/content.js` | Marks the YouTube page with the enabled features |
| `src/content.css` | Styles for each feature |
| `src/account.js` | Detects the account mode |
| `src/resume.js`, `src/resume-store.js` | Save and restore video positions |
| `src/menu.js` | Makes You and Subscriptions plain links in every menu layout |
| `src/home-feed.js` | Fills the signed-out home page |
| `src/player.js` | Speeds up ads and turns on theater mode |
| `src/popup/` | Toolbar popup: feature switches and settings |
| `src/resources/` | Images, in one folder per place of use: `logo/`, `popup/` |
| `src/_locales/` | Translations |
| `tests/` | Browser tests and test account setup |
| `scripts/start.mjs` | Opens Firefox with the extension, signed out or with a test account |
| `scripts/help.mjs` | Lists the commands |
| `scripts/sign.mjs` | Has Mozilla sign the extension |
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

Mozilla then signs it for distribution outside addons.mozilla.org, and the signed `.xpi` and
`updates.json` are added to the release. Firefox reads `updates.json` from the latest release to
find new versions. Mozilla signs each version only once, so a new release needs a new version.
Signing needs an [addons.mozilla.org API key](https://addons.mozilla.org/developers/addon/api/key/)
in two repository secrets:

```bash
gh secret set AMO_JWT_ISSUER
gh secret set AMO_JWT_SECRET
```

Each command asks for its value without showing it. A release that was published without a
signature gets one on the next run, which can also be started from the Actions tab. To sign on
your own computer, copy `.env.example` to `.env`, fill in the key and run `npm run sign`.

The extension's id, `better-youtube@shiroko.dev`, stays the same for good: Firefox and
addons.mozilla.org know the extension by it. To make it public on addons.mozilla.org later,
remove `update_url` from `src/manifest.json` and sign with `npm run sign -- --channel listed`.
Each listed version is reviewed by Mozilla first.

## License

[MIT](LICENSE)
