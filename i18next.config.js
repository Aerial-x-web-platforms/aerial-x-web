export default {
  locales: [
    "en", "fr", "es", "pt-PT", "pt-BR", "de", "it", "ar", "zh-CN",
    "zh-TW", "ja", "ko", "hi", "bn", "ur", "ru", "tr", "sw", "am", "zu"
  ],
  extract: {
    input: [
      "assets/i18n-runtime.js",
      "assets/site.js",
      "identity/**/*.js"
    ],
    ignore: [
      "assets/translations/**"
    ],
    output: "assets/translations/{{language}}/{{namespace}}.json",
    defaultNS: "common",
    primaryLanguage: "en",
    secondaryLanguages: [
      "fr", "es", "pt-PT", "pt-BR", "de", "it", "ar", "zh-CN",
      "zh-TW", "ja", "ko", "hi", "bn", "ur", "ru", "tr", "sw", "am", "zu"
    ],
    omitMissingKeys: true,
    defaultValue: ""
  },
  status: {
    checkIdentical: "off"
  },
  lint: {
    checkTranslationPlaceholders: "error"
  }
};
