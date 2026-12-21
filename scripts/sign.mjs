// Has Mozilla sign the extension for self-distribution (the "unlisted" channel, no AMO page).
//   npm run sign                 sign the version in src/manifest.json, save it to dist/
//   node scripts/sign.mjs --wait <minutes>   how long to wait for the signature (default 15)
//
// Needs an addons.mozilla.org API key in WEB_EXT_API_KEY and WEB_EXT_API_SECRET
// (https://addons.mozilla.org/developers/addon/api/key/). Mozilla accepts each version only
// once, so a version signed before is downloaded instead of submitted again.
// Also writes dist/updates.json, which Firefox reads to find new versions.
import { spawnSync } from "node:child_process";
import { createHmac, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const REPOSITORY = "https://github.com/BySuspect/BetterYoutubeAddon";

const root = fileURLToPath(new URL("..", import.meta.url));
const { values: options } = parseArgs({ options: { wait: { type: "string", default: "15" } } });
const waitMinutes = Number(options.wait);
if (!(waitMinutes >= 0)) fail("--wait needs a number of minutes.");

const { version, browser_specific_settings: settings } = JSON.parse(
  readFileSync(join(root, "src/manifest.json"), "utf8"),
);
const { id } = settings.gecko;
const out = join(root, "dist");
const fileName = `betteryoutube-${version}.xpi`;
const versionUrl = `https://addons.mozilla.org/api/v5/addons/addon/${encodeURIComponent(id)}/versions/v${version}/`;

// Pasted secrets often end with a space or a newline, which breaks the signature.
const key = (process.env.WEB_EXT_API_KEY ?? "").trim();
const secret = (process.env.WEB_EXT_API_SECRET ?? "").trim();
if (!key || !secret) fail("WEB_EXT_API_KEY and WEB_EXT_API_SECRET are not set. See .env.example.");

function fail(message) {
  console.error(message);
  process.exit(1);
}

function authHeader() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const claims = { iss: key, jti: randomUUID(), iat: now, exp: now + 60 };
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}`;
  return `JWT ${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}

const request = (url) => fetch(url, { headers: { Authorization: authHeader() } });

// The version's details on AMO, or null while AMO does not have it.
async function findVersion() {
  const response = await request(versionUrl);
  if (response.status === 404) return null;
  if (!response.ok) fail(`AMO answered ${response.status}: ${await response.text()}`);
  return response.json();
}

let details = await findVersion();
if (!details) {
  console.log(`Submitting version ${version} for signing...`);
  const webExt = join(root, "node_modules/web-ext/bin/web-ext.js");
  const { status } = spawnSync(
    process.execPath,
    [webExt, "sign", "--source-dir", "src", "--artifacts-dir", out, "--channel", "unlisted", "--approval-timeout", "0"],
    { cwd: root, stdio: "inherit", env: { ...process.env, WEB_EXT_API_KEY: key, WEB_EXT_API_SECRET: secret } },
  );
  if (status !== 0) fail("The submission failed.");
  details = await findVersion();
}
if (details && details.channel !== "unlisted") {
  fail(`Version ${version} is on AMO as a listed version. Raise the version in src/manifest.json.`);
}

const deadline = Date.now() + waitMinutes * 60_000;
while (details?.file.status !== "public" && Date.now() < deadline) {
  if (details?.file.status === "disabled") fail(`Mozilla refused to sign version ${version}.`);
  console.log(`Waiting for the signature (${details?.file.status ?? "not found yet"})...`);
  await new Promise((resolve) => setTimeout(resolve, 15_000));
  details = await findVersion();
}
if (details?.file.status !== "public") fail(`Version ${version} is not signed yet. Try again later.`);

const download = await request(details.file.url);
if (!download.ok) fail(`Downloading the signed file failed: ${download.status}`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, fileName), Buffer.from(await download.arrayBuffer()));

// Firefox checks update_url (in the manifest) for this file and installs newer versions itself.
const update = { version, update_link: `${REPOSITORY}/releases/download/v${version}/${fileName}` };
writeFileSync(join(out, "updates.json"), `${JSON.stringify({ addons: { [id]: { updates: [update] } } }, null, 2)}\n`);
console.log(`Saved dist/${fileName} and dist/updates.json`);
