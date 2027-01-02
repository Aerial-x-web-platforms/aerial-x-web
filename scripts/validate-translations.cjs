"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = process.cwd();
const reportPath = process.argv[2] || path.join(root, "translation-completeness-report.json");
const expected = [
  "en", "fr", "es", "pt-PT", "pt-BR", "de", "it", "ar", "zh-CN",
  "zh-TW", "ja", "ko", "hi", "bn", "ur", "ru", "tr", "sw", "am", "zu"
];
const registry = JSON.parse(fs.readFileSync(
  path.join(root, "assets/translations/registry.json"), "utf8"
));
assert.equal(registry.defaultLanguage, "en", "English must remain the default language");
assert.equal(registry.fallbackLanguage, "en", "English must remain the runtime fallback");

const locales = registry.supportedLanguages.map((entry) => entry.code);
assert.deepEqual(locales, expected, "The 20 approved locale codes and their order must remain exact");
assert.equal(new Set(locales).size, 20, "Locale codes must be unique");

const englishPath = path.join(root, "assets/translations/en/common.json");
const english = JSON.parse(fs.readFileSync(englishPath, "utf8"));
const keys = Object.keys(english);
assert.ok(keys.length > 0, "English source namespace must not be empty");
for (const key of keys) {
  assert.equal(typeof english[key], "string", "English key must be text: " + key);
  assert.ok(english[key].trim(), "English source value must not be empty: " + key);
}

const rtl = new Set(["ar", "ur"]);
const report = {
  schemaVersion: 1,
  sourceLanguage: "en",
  fallbackLanguage: "en",
  totalSourceKeys: keys.length,
  localeCount: locales.length,
  locales: []
};

for (const entry of registry.supportedLanguages) {
  assert.equal(entry.status, "supported", "All approved locales must remain selectable");
  assert.equal(entry.direction, rtl.has(entry.code) ? "rtl" : "ltr",
    "Direction metadata is incorrect for " + entry.code);

  const resourcePath = path.join(root, "assets", "translations", entry.code, "common.json");
  assert.ok(fs.existsSync(resourcePath), "Missing resource file: " + resourcePath);
  const resource = JSON.parse(fs.readFileSync(resourcePath, "utf8"));
  const translatedKeys = keys.filter((key) =>
    typeof resource[key] === "string" && resource[key].trim().length > 0
  );
  const percent = keys.length ? Math.round(translatedKeys.length * 100 / keys.length) : 100;
  const missingKeys = keys.filter((key) => !translatedKeys.includes(key));
  const reviewStatus = entry.reviewStatus || "not_reviewed";
  const translationStatus = entry.translationStatus || "not_started";

  if (entry.code === "en") {
    assert.equal(percent, 100, "English source keys must all be present");
    assert.equal(translationStatus, "source", "English is the source, not a translated locale");
  } else if (translationStatus !== "reviewed") {
    assert.notEqual(reviewStatus, "approved",
      "A translation cannot be approved before the registry marks it reviewed: " + entry.code);
  }

  report.locales.push({
    code: entry.code,
    name: entry.name,
    direction: entry.direction,
    translatedKeys: translatedKeys.length,
    totalKeys: keys.length,
    percent,
    translationStatus,
    reviewStatus,
    missingKeys
  });
}

const arabic = registry.supportedLanguages.find((entry) => entry.code === "ar");
const urdu = registry.supportedLanguages.find((entry) => entry.code === "ur");
assert.equal(arabic.direction, "rtl");
assert.equal(urdu.direction, "rtl");

const runtime = fs.readFileSync(path.join(root, "assets/i18n-runtime.js"), "utf8");
assert.match(runtime, /fallbackLng:\s*DEFAULT_LANGUAGE/,
  "Runtime must explicitly fall back to English");
assert.match(runtime, /RTL_LANGUAGES = new Set\(\["ar", "ur"\]\)/,
  "Runtime must treat Arabic and Urdu as right-to-left");
const siteCss = fs.readFileSync(path.join(root, "assets/site.css"), "utf8");
const accountCss = fs.readFileSync(path.join(root, "identity/compact-account.css"), "utf8");
assert.match(siteCss, /html\[dir="rtl"\]/, "Shared website CSS must provide an RTL baseline");
assert.match(accountCss, /html\[dir="rtl"\]/, "Account form CSS must provide an RTL baseline");
assert.match(runtime, /returnEmptyString:\s*false/,
  "Empty translated values must fall back instead of erasing source text");
assert.match(runtime, /node\.textContent\s*=\s*i18next\.t/,
  "Translated text must be inserted through textContent");
assert.doesNotMatch(runtime, /\.innerHTML\s*=/,
  "Translation content must not be inserted as raw HTML");

const output = {
  ...report,
  generatedAt: new Date().toISOString(),
  aggregate: {
    localesWithAllSourceKeys: report.locales.filter((entry) => entry.percent === 100).length,
    targetLocalesAwaitingTranslation: report.locales.filter((entry) =>
      entry.code !== "en" && entry.percent < 100
    ).length,
    note: "Missing strings use the English fallback. Percent complete measures non-empty values, not human approval."
  }
};

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, JSON.stringify(output, null, 2) + "\n");
console.log("AERIAL X translation structure passed: 20 approved locale codes, English fallback, Arabic/Urdu RTL metadata.");
for (const entry of report.locales) {
  console.log(entry.code + ": " + entry.translatedKeys + "/" + entry.totalKeys +
    " keys (" + entry.percent + "%), " + entry.translationStatus +
    ", review=" + entry.reviewStatus);
}
console.log("Completeness report: " + reportPath);
