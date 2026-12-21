// Opens Firefox with the extension loaded from src/, reloading it on every change.
//   npm start                      signed out, in a fresh profile
//   npm start -- free|premium      signed in with a test account (see npm run test:login)
// Signed-in runs use a copy of the test account's profile, so the tests' profile stays as it is.
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ACCOUNTS, profilePath } from "../tests/profiles.mjs";

const MODES = ["signed-out", ...ACCOUNTS];
const root = fileURLToPath(new URL("..", import.meta.url));
const mode = process.argv[2] ?? "signed-out";

if (!MODES.includes(mode)) {
  console.error(`Usage: npm start -- ${MODES.join("|")}`);
  process.exit(1);
}

const args = ["run", "--source-dir", "src", "--start-url", "https://www.youtube.com/"];
if (mode !== "signed-out") {
  const profile = profilePath(mode);
  if (!existsSync(profile)) {
    console.error(`The ${mode} test account is not set up yet. Run: npm run test:login -- ${mode}`);
    process.exit(1);
  }
  // Firefox caches an extension's files by its version, which stays the same during development.
  rmSync(join(profile, "startupCache"), { recursive: true, force: true });
  // The tests mute their profiles; a window to try things in should have sound.
  args.push("--firefox-profile", profile, "--pref", "media.volume_scale=1.0");
}

console.log(`Starting Firefox ${mode === "signed-out" ? "signed out" : `with the ${mode} test account`}.`);
const { status } = spawnSync(process.execPath, [join(root, "node_modules/web-ext/bin/web-ext.js"), ...args], {
  cwd: root,
  stdio: "inherit",
});
process.exit(status ?? 1);
