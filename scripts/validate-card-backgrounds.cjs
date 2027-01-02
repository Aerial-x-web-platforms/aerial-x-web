"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = process.cwd();
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const manifest = JSON.parse(read("assets/images/generated/asset-manifest.json"));
const imageLayer = read("assets/card-backgrounds.js");
const siteCss = read("assets/site.css");
const authCss = read("identity/compact-account.css");
const compact = read("identity/compact-account.js");
const siteJs = read("assets/site.js");
const identityImageCss = read("identity/compact-account.css");

assert.ok(Array.isArray(manifest.assets) && manifest.assets.length >= 100,
  "the site needs a substantial set of original generated WebP assets");
const assetByName = new Map(manifest.assets.map((asset) => [path.basename(asset.file), asset]));
for (const asset of manifest.assets) {
  assert.equal(asset.width, 640, asset.file + " width must remain 640px");
  assert.equal(asset.height, 360, asset.file + " height must remain 360px");
  assert.ok(asset.bytes <= 50000, asset.file + " must remain below the 50 KB image budget");
}

const htmlFiles = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".git", "node_modules", ".next", "dist"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      htmlFiles.push(path.relative(root, absolute));
    }
  }
}
walk(root);
assert.ok(htmlFiles.length >= 25, "all existing public HTML pages must be checked");

const assigned = [];
const cardPattern = /<article\b([^>]*)>/gi;
const extraPattern = /<(?:section|div)\b([^>]*class=["'][^"']*\b(?:auth-landing|content-step|desktop-download-card)\b[^"']*["'][^>]*)>/gi;
const attribute = /\bdata-ax-card-image=["']([^"']+)["']/i;
for (const page of htmlFiles) {
  const html = read(page);
  for (const match of html.matchAll(cardPattern)) {
    const found = match[1].match(attribute);
    assert.ok(found, page + " has an article without its own image");
    assert.ok(assetByName.has(found[1]), page + " references missing image " + found[1]);
    assigned.push({ page, file: found[1], kind: "article" });
  }
  for (const match of html.matchAll(extraPattern)) {
    const found = match[1].match(attribute);
    assert.ok(found, page + " has a feature/auth/download card without its own image");
    assert.ok(assetByName.has(found[1]), page + " references missing image " + found[1]);
    assigned.push({ page, file: found[1], kind: "feature" });
  }

  const textOnly = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|gt|lt|quot|#39|nbsp);/gi, " ");
  assert.ok(!/(?:^|\s)a\s*\.?\s*>/i.test(textOnly),
    page + " contains stray visible a> or a.> text");
  const ctaLabels = [...html.matchAll(/<a\b[^>]*class=["'][^"']*\bnav-cta\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)];
  for (const cta of ctaLabels) {
    assert.ok(!/a\s*\.?\s*>/i.test(cta[1].replace(/<[^>]*>/g, " ")),
      page + " contains stray text inside its Get Started CTA");
  }
}


assert.ok(siteJs.indexOf("card-backgrounds.js") >= 0 &&
  siteJs.indexOf("card-backgrounds.js") < siteJs.indexOf("const siteScriptUrl"),
  "card image helper must bootstrap before page-specific enhancements");
assert.ok(read("admin/index.html").includes("../assets/card-backgrounds.js"),
  "standalone admin page must load the card image helper");
assert.ok(siteCss.includes("Card image visibility: one readable scrim") &&
  siteCss.includes("rgba(2,9,21,.46)") && siteCss.includes("content: none !important"),
  "public card images must not be obscured by stacked dark overlays");
assert.ok(identityImageCss.includes("Account-page image layers") &&
  identityImageCss.includes("object-fit: cover") &&
  identityImageCss.includes("ax-card-image-host::after"),
  "account page must position and layer its card images");

const compatibilityGuide = read("android-compatibility.html");
const compatibilityCards = [...compatibilityGuide.matchAll(/class=["'][^"']*\bcontent-card\b[^"']*["'][^>]*data-ax-card-image=["']([^"']+)["']/g)];
assert.equal(compatibilityCards.length, 3, "Android compatibility guide must have three topic-specific image cards");
for (const match of compatibilityCards) {
  assert.ok(assetByName.has(match[1]), "Android compatibility card image must exist in the asset manifest: " + match[1]);
}
const index = read("index.html");
const heroMatch = index.match(/<img\b[^>]*class=["']hero-panel-image["'][^>]*>/i);
assert.ok(heroMatch, "homepage hero must contain a dedicated right-panel image");
assert.match(heroMatch[0], /fetchpriority=["']high["']/i, "hero image must have high fetch priority");
assert.match(heroMatch[0], /loading=["']eager["']/i, "hero image must load eagerly");
assert.match(heroMatch[0], /decoding=["']async["']/i, "hero image must decode asynchronously");
const heroSrc = heroMatch[0].match(/\bsrc=["'][^"']+\/([^/"']+)["']/i);
assert.ok(heroSrc && assetByName.has(heroSrc[1]), "hero image must reference a manifest asset");
assigned.push({ page: "index.html", file: heroSrc[1], kind: "hero" });

const visualAuthNames = [
  "accounts-admin-help-13-account-profile-panel.webp",
  "accounts-admin-help-02-glowing-tiered-plan-cylinders.webp",
  "accounts-admin-help-08-six-otp-code-panels.webp",
  "accounts-admin-help-06-email-envelope-icon.webp"
];
for (const name of visualAuthNames) {
  assert.ok(assetByName.has(name), "authentication artwork missing from manifest: " + name);
  assigned.push({ page: "identity/index.html", file: name, kind: "auth" });
}
const imageCounts = new Map();
for (const entry of assigned) imageCounts.set(entry.file, (imageCounts.get(entry.file) || 0) + 1);
const duplicateImages = [...imageCounts.entries()].filter(([, count]) => count > 1);
if (duplicateImages.length) console.error("Duplicate image assignments:", JSON.stringify(duplicateImages));
assert.equal(new Set(assigned.map((entry) => entry.file)).size, assigned.length,
  "every card, the homepage hero and all four authentication modes must use globally unique images");

const trustRegion = index.split('class="trust-strip"')[1]?.split("</div>\n  </div>")[0] || "";
const trustOpenings = [...trustRegion.matchAll(/<div\b[^>]*>/gi)];
assert.equal(trustOpenings.length, 4, "homepage must retain four distinct trust tiles");
for (const opening of trustOpenings) {
  const found = opening[0].match(attribute);
  assert.ok(found && assetByName.has(found[1]), "each homepage trust tile needs a unique manifest image");
  assigned.push({ page: "index.html", file: found[1], kind: "trust" });
}
assert.ok(index.includes("assets/site.js"), "homepage must preserve its existing site behavior and navigation");
assert.ok((index.match(/<a\b/gi) || []).length >= 20, "homepage navigation and working links must be preserved");

for (const token of [
  'querySelectorAll("[data-ax-card-image]")',
  'image.loading = "lazy"',
  'image.decoding = "async"',
  'image.fetchPriority = "low"',
  'authImageByMode'
]) assert.ok(imageLayer.includes(token), "optimized card-image loading contract missing " + token);
assert.ok(siteCss.includes(".ax-card-image-host.content-card::after") &&
  siteCss.includes("rgba(2,10,25,.46)") && siteCss.includes(".ax-card-image-host.content-step::after"),
  "later page overlays must not conceal the card artwork");
assert.ok(siteJs.includes("normalizeGetStartedLabels") && siteJs.includes('cta.replaceChildren(document.createTextNode(signed?"Open AERIAL X":"Get Started"));'),
  "the shared navigation CTA must show Get Started for logged-out visitors and Open AERIAL X only for a verified session");
assert.ok(read("index.html").includes('href="android-compatibility.html"'),
  "Android Compatibility card must route to its dedicated guide, not the Release Centre");
assert.ok(compatibilityGuide.includes("Android 10 or later (API level 29+)") &&
  compatibilityGuide.includes("AERIAL X LINK") &&
  compatibilityGuide.includes('href="assets/site.css"') && compatibilityGuide.includes('src="assets/site.js"'),
  "dedicated Android compatibility guide must explain the supported OS baseline and use the shared site loader");
assert.ok(siteCss.includes("Final card-photo treatment: remove stacked black surfaces") &&
  siteCss.includes("ax-card-image-host.eco-card::after") &&
  siteCss.includes("content: none !important") &&
  siteCss.includes("rgba(2,9,21,.30)"),
  "image-backed cards must use one light scrim rather than layered black overlays");
assert.ok(siteJs.includes("normalizeGetStartedLabels") && siteJs.includes("cta.replaceChildren("),
  "shared navigation script must sanitize visible Get Started CTA labels");

assert.ok(siteCss.includes(".ax-card-image-host > img.ax-card-image") &&
  siteCss.includes("object-fit: cover") &&
  siteCss.includes(".hero.welcome-card .hero-panel-image"),
  "responsive card and full-panel hero image CSS is incomplete");
assert.ok(authCss.includes(".auth-pane") && compact.includes('makePane("login"') &&
  compact.includes('makePane("register"') && compact.includes('makePane("verify"') &&
  compact.includes('makePane("forgot"'),
  "existing authentication cards and their flows must remain intact");

console.log(JSON.stringify({
  status: "PASS",
  htmlPages: htmlFiles.length,
  staticCardImages: assigned.filter((entry) => ["article", "feature", "trust"].includes(entry.kind)).length,
  heroImages: 1,
  authenticationImages: 4,
  totalUniqueAssignments: assigned.length,
  compressedImageAssets: manifest.assets.length,
  maxAssetBytes: Math.max(...manifest.assets.map((asset) => asset.bytes)),
  visibleAnchorTextErrors: 0
}, null, 2));
