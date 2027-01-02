"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = process.cwd();
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const manifest = JSON.parse(read("assets/images/generated/asset-manifest.json"));
const visual = read("assets/card-backgrounds.js");
const siteCss = read("assets/site.css");
const authCss = read("identity/compact-account.css");
const compact = read("identity/compact-account.js");

assert.ok(Array.isArray(manifest.assets) && manifest.assets.length >= 9,
  "the background manifest must contain enough real image assets");
const available = new Set(manifest.assets.map((item) => path.basename(item.file)));

const setStart = visual.indexOf("const authImageSets = {");
const setEnd = visual.indexOf("\\n  };", setStart);
assert.ok(setStart >= 0 && setEnd > setStart, "dedicated authentication image sets are required");
const authSetsText = visual.slice(setStart, setEnd);
const modes = ["login", "register", "forgot", "verify"];
const authNames = [];
for (const mode of modes) {
  const modeStart = authSetsText.indexOf(mode + ": [");
  const modeEnd = authSetsText.indexOf("]", modeStart);
  assert.ok(modeStart >= 0 && modeEnd > modeStart, "missing image set for " + mode);
  const names = authSetsText.slice(modeStart, modeEnd).split('"').filter((value) => value.endsWith(".webp"));
  assert.equal(names.length, 3, mode + " must have exactly three images");
  assert.equal(new Set(names).size, 3, mode + " images must be distinct");
  for (const name of names) {
    assert.ok(available.has(name), mode + " references missing asset " + name);
    authNames.push(name);
  }
}
assert.equal(new Set(authNames).size, authNames.length,
  "sign-in, create-account, recovery and verification image sets must not overlap");

for (const token of [
  ".auth-pane", ".auth-switches button", "[data-content-rotate]",
  "new Set(requested).size === 3", "usedFiles.has(filename)",
  "assigned-three-unique", "ax-card-background-layer", "}, 4000);"
]) assert.ok(visual.includes(token), "card background contract missing " + token);

assert.ok(siteCss.includes(".ax-card-background-stack") &&
  siteCss.includes(".ax-card-background-layer.is-active") &&
  siteCss.includes(".ax-card-background-shade") &&
  siteCss.includes(".ax-ripple") &&
  siteCss.includes(".ax-card-glow"), "site-wide background and interaction styles are incomplete");
assert.ok(authCss.includes(".auth-pane>.ax-card-background-stack") &&
  authCss.includes(".auth-pane .ax-ripple") &&
  authCss.includes(".auth-pane.ax-pointer-active>.ax-card-glow"),
  "authentication image, ripple and glow styles are incomplete");

for (const mode of ["login", "register", "verify", "forgot"]) {
  assert.ok(compact.includes('makePane("' + mode + '"'),
    "authentication pane missing mode " + mode);
}
assert.ok(compact.includes('forgotPane.appendChild(recoveryPanel)'),
  "the Forgot Password card must retain the real recovery form");

const keyPages = ["index.html", "signup.html", "forgot-password.html"];
for (const page of keyPages) {
  const html = read(page);
  assert.ok(html.includes("assets/site.js"),
    page + " must load the shared site-wide background initializer");
}
const identityHtml = read("identity/index.html");
assert.ok(identityHtml.includes("../assets/card-backgrounds.js"),
  "the identity page must load the shared background initializer directly");

console.log("AERIAL X card background contract passed: three unique rotating images per selected card; separate sign-in, create-account, verify and recovery artwork; ripple/glow styles present.");
