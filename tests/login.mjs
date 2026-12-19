// Opens a test account's profile in a normal Firefox window, so its owner can sign in by hand.
//   npm run test:login -- free|premium
import { spawnSync } from "node:child_process";
import { ACCOUNTS, FIREFOX, prepareProfile, profilePath } from "./profiles.mjs";

const account = process.argv[2];
if (!ACCOUNTS.includes(account)) {
  console.error(`Usage: npm run test:login -- ${ACCOUNTS.join("|")}`);
  process.exit(1);
}

const path = profilePath(account);
prepareProfile(path, { "browser.aboutwelcome.enabled": false });
console.log(`Sign in to YouTube with the ${account} test account, then close the window.`);
const { status } = spawnSync(
  FIREFOX,
  ["--no-remote", "--profile", path, "https://www.youtube.com/"],
  { stdio: "ignore" },
);
process.exit(status ?? 1);
