// Firefox profiles for the test accounts. They hold real sign-ins, so they live outside the
// repository and are readable only by their owner.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const FIREFOX = process.env.FIREFOX ?? "firefox";
export const ACCOUNTS = ["free", "premium"];

const dataHome = process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share");

export function profilePath(account) {
  return join(dataHome, "betteryoutube-tests", account);
}

export function prepareProfile(path, prefs) {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  const lines = Object.entries(prefs).map(
    ([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});`,
  );
  writeFileSync(join(path, "user.js"), `${lines.join("\n")}\n`);
  // Left behind by a run that was stopped; see toolkit.startup.max_resumed_crashes.
  rmSync(join(path, ".startup-incomplete"), { force: true });
  // Firefox caches an extension's files by its version, which stays the same during development.
  rmSync(join(path, "startupCache"), { recursive: true, force: true });
}
