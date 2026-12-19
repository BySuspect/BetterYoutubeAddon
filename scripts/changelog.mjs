// Builds the changelog from commit titles, grouped by their first word.
//   node scripts/changelog.mjs            writes CHANGELOG.md
//   node scripts/changelog.mjs --current  prints the notes of the version in the manifest
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const GROUPS = { Add: "Added", Enable: "Added", Fix: "Fixed", Remove: "Removed" };
const GROUP_ORDER = ["Added", "Changed", "Fixed", "Removed"];
const IGNORED_TITLES = ["initial commit", "Update changelog"];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const lines = (text) => text.split("\n").filter(Boolean);

function notes(range) {
  const groups = new Map(GROUP_ORDER.map((name) => [name, []]));
  for (const title of lines(git("log", "--no-merges", "--format=%s", range))) {
    if (IGNORED_TITLES.includes(title)) continue;
    groups.get(GROUPS[title.split(" ")[0]] ?? "Changed").push(`- ${title}`);
  }
  return [...groups]
    .filter(([, items]) => items.length > 0)
    .map(([name, items]) => `### ${name}\n\n${items.join("\n")}`)
    .join("\n\n");
}

const { version } = JSON.parse(readFileSync("src/manifest.json", "utf8"));
const current = `v${version}`;
const tags = lines(git("tag", "--merged", "HEAD", "--list", "v*", "--sort=-v:refname"));

// Commits after the last tag belong to the manifest's version until that version is released.
const sections = [
  { name: tags.includes(current) ? "Unreleased" : current, end: "HEAD" },
  ...tags.map((tag) => ({ name: tag, end: tag })),
].map(({ name, end }, index) => ({
  name,
  date: git("log", "-1", "--format=%cs", end),
  body: notes(tags[index] ? `${tags[index]}..${end}` : end),
}));

if (process.argv.includes("--current")) {
  console.log(sections.find(({ name }) => name === current).body);
} else {
  const body = sections
    .filter((section) => section.body)
    .map(({ name, date, body }) => `## ${name === "Unreleased" ? name : `${name} (${date})`}\n\n${body}\n`)
    .join("\n");
  writeFileSync("CHANGELOG.md", `# Changelog\n\n${body}`);
}
