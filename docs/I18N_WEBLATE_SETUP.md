# AERIAL X WEB — translation workflow and Hosted Weblate setup

## Approved locale set

The website source language is English (en). The exactly 20 approved locale codes are:

en, fr, es, pt-PT, pt-BR, de, it, ar, zh-CN, zh-TW, ja, ko, hi, bn, ur, ru, tr, sw, am, zu.

Arabic (ar) and Urdu (ur) are right-to-left. Every other approved locale is left-to-right. Do not substitute additional languages or silently drop one of these codes.

## Runtime behavior

- i18next is loaded by the existing shared assets/site.js loader; assets/i18n-runtime.js initializes the source and selected locale resources.
- English is the explicit fallback language. A missing or empty target-language value falls back to English; empty strings are not allowed to blank visible copy.
- Text is written with textContent. Translatable accessibility attributes use a strict allow-list: aria-label, aria-description, title, placeholder and alt.
- The language selector reads assets/translations/registry.json, which exposes translation status and measured non-empty-key completeness.
- assets/translations/en.json is retained for compatibility. i18next resources live under assets/translations/<locale>/common.json.
- The initial non-English common namespace contains first-pass machine-assisted navigation labels. Each target locale is marked `machine_draft` and `not_reviewed`; this is coverage information, not approval or publication readiness.

## Extraction and validation

Node.js 22 is used in CI. i18next-cli is pinned to 1.100.1 for reproducible extraction, status and lint behavior.

Commands:

    npm install --no-save --package-lock=false --ignore-scripts --no-audit --no-fund i18next-cli@1.100.1
    npx --no-install i18next-cli extract
    npx --no-install i18next-cli status
    npx --no-install i18next-cli lint
    node scripts/validate-translations.cjs translation-completeness-report.json

When a source key is added or changed, update the English source namespace and run extraction. Commit extracted keys, then have the target-language editors translate them. status reports missing target-language values; lint checks hard-coded strings and placeholder consistency. CI keeps status/lint as visible non-blocking debt while translations are incomplete, but fails structural/registry/extraction validation.

## Hosted Weblate project configuration

The Hosted Weblate workspace owner must complete the first-party GitHub App authorization in their own account. This repository does not store a Weblate token, webhook secret, or OAuth credential.

Create the project and import this repository through Hosted Weblate's GitHub App connection:

- Repository: https://github.com/Aerial-x-web-platforms/aerial-x-web
- Project slug: aerial-x-web
- Component: AERIAL X WEB — common UI
- Source language: English (en)
- Translation file mask: assets/translations/*/common.json
- Monolingual base file: assets/translations/en/common.json
- Managed target languages: the 19 non-English codes in the approved registry.
- Push/PR workflow: use the Hosted Weblate GitHub App; have Weblate create translation branches and pull requests. Do not configure direct write credentials in this repository.

Recommended translation review process:
1. Allow machine-assisted suggestions only as drafts.
2. Require a qualified human linguist to review meaning, locale conventions, placeholders, UI fit, and legal/product terminology.
3. Machine-assisted draft suggestions may be stored with `translationStatus=machine_draft` and `reviewStatus=not_reviewed`; never label them approved or publication-ready.
4. Qualified reviewers must verify meaning, locale conventions, product/legal terminology and UI fit. Keep uncertain or legal wording on English fallback until reviewed.
5. Merge only after translation completeness and placeholder checks pass and reviewers accept the language.
5. Do not machine-translate legal copy without qualified legal review.

Hosted Weblate is not yet connected to the owner's workspace by this code change. The owner must authorize its GitHub App and create/import the project. Until then, translation files remain repository-managed and the CI completeness report is authoritative.

## Arabic RTL acceptance

Static checks require both ar and ur to set document direction to rtl; the runtime also sets lang and dir from the locale registry. Before public deployment, perform browser visual/keyboard acceptance for both RTL locales at desktop and mobile widths, including navigation order, forms, icon direction, bidirectional numbers/email/URLs, focus order and text overflow. This static check does not claim that browser visual acceptance has happened.
