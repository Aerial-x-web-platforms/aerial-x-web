/* AERIAL X WEB i18next runtime.
 * English is always loaded first; empty/missing target values fall back to English.
 * Translation keys are applied with textContent or safe DOM attributes only.
 */
(() => {
  "use strict";

  const i18next = window.i18next;
  if (!i18next) {
    document.documentElement.dataset.i18nFallback = "english";
    return;
  }

  const ROOT = new URL("translations/", new URL("assets/", document.baseURI)).href;
  const DEFAULT_LANGUAGE = "en";
  const RTL_LANGUAGES = new Set(["ar", "ur"]);
  const SUPPORTED = new Set([
    "en", "fr", "es", "pt-PT", "pt-BR", "de", "it", "ar", "zh-CN",
    "zh-TW", "ja", "ko", "hi", "bn", "ur", "ru", "tr", "sw", "am", "zu"
  ]);

  const LABEL_KEYS = new Map([
    ["Home", "home"], ["Platform", "platform"], ["Solutions", "solutions"],
    ["Centres", "centres"], ["Centers", "centres"], ["Products", "products"],
    ["Resources", "resources"], ["About", "about"], ["Sign In", "signIn"],
    ["Get Started", "getStarted"], ["Learn More", "learnMore"],
    ["Privacy", "privacy"], ["Privacy Policy", "privacy"],
    ["Terms", "terms"], ["Terms of Service", "terms"]
  ]);

  let activeLanguage = DEFAULT_LANGUAGE;
  let ready = false;
  let pendingLanguage = DEFAULT_LANGUAGE;
  let initPromise = null;
  const bundles = new Map();

  async function readBundle(code) {
    if (bundles.has(code)) return bundles.get(code);
    const response = await fetch(new URL(code + "/common.json", ROOT), {
      method: "GET",
      mode: "same-origin",
      credentials: "same-origin",
      cache: "no-cache",
      redirect: "error",
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("I18N_RESOURCE_HTTP_" + response.status);
    const data = await response.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("I18N_RESOURCE_INVALID");
    }
    bundles.set(code, data);
    return data;
  }

  function applyDocument() {
    if (!ready) return;
    const direction = RTL_LANGUAGES.has(activeLanguage) ? "rtl" : "ltr";
    document.documentElement.lang = activeLanguage;
    document.documentElement.dir = direction;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const value = i18next.t(node.dataset.i18n);
      if (typeof value === "string" && value) node.textContent = value;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
      const pairs = node.dataset.i18nAttr.split(";").map((item) => item.trim()).filter(Boolean);
      pairs.forEach((pair) => {
        const separator = pair.indexOf(":");
        if (separator < 1) return;
        const attribute = pair.slice(0, separator).trim();
        const key = pair.slice(separator + 1).trim();
        if (!/^(aria-label|aria-description|title|placeholder|alt)$/.test(attribute)) return;
        node.setAttribute(attribute, i18next.t(key));
      });
    });

    document.querySelectorAll("a,button").forEach((node) => {
      if (node.hasAttribute("data-i18n")) return;
      const source = (node.textContent || "").trim();
      const key = LABEL_KEYS.get(source);
      if (!key) return;
      node.dataset.i18n = key;
      node.textContent = i18next.t(key);
    });

    document.documentElement.dataset.i18nLanguage = activeLanguage;
    window.dispatchEvent(new CustomEvent("aerialx:i18n-ready", {
      detail: { language: activeLanguage, direction }
    }));
  }

  async function initialize(code) {
    const selected = SUPPORTED.has(code) ? code : DEFAULT_LANGUAGE;
    const english = await readBundle(DEFAULT_LANGUAGE);
    const chosen = selected === DEFAULT_LANGUAGE ? english : await readBundle(selected);
    const resources = {
      [DEFAULT_LANGUAGE]: { common: english },
      [selected]: { common: chosen }
    };
    if (!i18next.isInitialized) {
      await i18next.init({
        lng: selected,
        fallbackLng: DEFAULT_LANGUAGE,
        supportedLngs: Array.from(SUPPORTED),
        nonExplicitSupportedLngs: false,
        load: "currentOnly",
        ns: ["common"],
        defaultNS: "common",
        resources,
        returnEmptyString: false,
        cleanCode: true,
        interpolation: { escapeValue: true },
        initImmediate: false
      });
    } else {
      i18next.addResourceBundle(DEFAULT_LANGUAGE, "common", english, true, true);
      i18next.addResourceBundle(selected, "common", chosen, true, true);
      await i18next.changeLanguage(selected);
    }
    activeLanguage = selected;
    ready = true;
    applyDocument();
  }

  function setLanguage(code) {
    pendingLanguage = SUPPORTED.has(code) ? code : DEFAULT_LANGUAGE;
    const next = initialize(pendingLanguage).catch(async () => {
      document.documentElement.dataset.i18nFallback = "english";
      if (pendingLanguage !== DEFAULT_LANGUAGE) {
        try { await initialize(DEFAULT_LANGUAGE); } catch (_) { /* Keep source text. */ }
      }
    });
    initPromise = next;
    return next;
  }

  function t(key, options) {
    return ready ? i18next.t(key, options) : String(key);
  }

  function apply() {
    applyDocument();
  }

  // Explicit source keys are intentionally discoverable by i18next-cli extraction.
  function translationSourceKeys() {
    return [
      i18next.t("home"), i18next.t("platform"), i18next.t("solutions"),
      i18next.t("centres"), i18next.t("products"), i18next.t("resources"),
      i18next.t("about"), i18next.t("signIn"), i18next.t("getStarted"),
      i18next.t("learnMore"), i18next.t("privacy"), i18next.t("terms")
    ];
  }

  window.AERIALX_I18N = Object.freeze({
    setLanguage,
    t,
    apply,
    get language() { return activeLanguage; },
    get ready() { return ready; },
    get pending() { return initPromise; },
    translationSourceKeys
  });

  const requested = localStorage.getItem("aerialx-language") || pendingLanguage;
  setLanguage(requested);
})();
