// Lists the commands of this project: npm run help
const SECTIONS = [
  ["Try the extension", [
    ["npm start", "open Firefox signed out, with the extension; reloads on every change"],
    ["npm start -- free", "the same, signed in with the free test account"],
    ["npm start -- premium", "the same, signed in with the premium test account"],
  ]],
  ["Test", [
    ["npm test", "check every account mode on the real YouTube (about half a minute)"],
    ["npm test -- signed-out", "check only the named modes: signed-out, free, premium"],
    ["SCREENSHOTS=<folder> npm test", "also save screenshots of each step to <folder>"],
    ["npm run test:login -- free", "sign in to a test account once (free or premium)"],
    ["npm run lint", "check the extension for errors"],
  ]],
  ["Release", [
    ["npm run build", "write the extension as a zip to dist/"],
    ["npm run sign", "have Mozilla sign it (unlisted); needs the key in .env"],
    ["npm run sign -- --channel listed", "publish on addons.mozilla.org instead"],
  ]],
];

const width = Math.max(...SECTIONS.flatMap(([, commands]) => commands.map(([command]) => command.length)));
for (const [title, commands] of SECTIONS) {
  console.log(`\n${title}`);
  for (const [command, text] of commands) console.log(`  ${command.padEnd(width)}  ${text}`);
}
console.log();
