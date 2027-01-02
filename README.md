# AERIAL X WEB

Public-facing AERIAL X platform website.

## Scope
- Product overview and platform information.
- Public navigation to the separate AERIAL X LINK release catalogue.
- No authentication, customer data, payment processing, or private release files are implemented in this static site.

## Security boundary
- Do not add credentials, API keys, session tokens, private certificates, customer records, or release binaries.
- Production identity and account linking must use the canonical AERIAL X release service over a verified HTTPS origin.
- Do not enable browser login forms until the production API, allowed origin, and session security checks are deployed and accepted.

## Deployment
GitHub Actions publishes the repository root to GitHub Pages using the official Pages artifact/deploy actions. The site is a static public information surface only.

## Website redesign and image installation — 29 December 2026

The visual redesign has been staged for the two actual GitHub Pages repositories:

- Main website: Aerial-x-web-platforms/aerial-x-web
- LINK Release Centre: Aerial-x-web-platforms/aerial-x-link-download

The 217-image WebP library is installed in assets/images/generated/images/; the complete filename/prompt catalogue is available in IMAGES.md. Each image was checked against the 120 KB target. The image-reference audit passed for the main website (75 unique references) and Release Centre review (50 unique references), with zero missing references.

The main-site GitHub staging copy preserves the repository's original config.js, identity/app.js, identity/style.css, and GitHub Pages workflow. The identity visual treatment is a separate presentation-only layer. The production API remains unconfigured, so account operations remain disabled until the verified HTTPS API is connected. The Release catalogue keeps APK downloads disabled and contains no public APK or checksum URL.

Responsive browser acceptance at 390px and 1440px, full accessibility/performance acceptance, and public deployment verification are still in progress. Do not treat local staging as a completed production deployment.


## Internationalization foundation

- The approved language registry contains exactly 20 locales: en, fr, es, pt-PT, pt-BR, de, it, ar, zh-CN, zh-TW, ja, ko, hi, bn, ur, ru, tr, sw, am and zu.
- i18next 27.2.17 is loaded by the existing public-site loader. English is the explicit fallback; Arabic and Urdu use RTL document direction.
- i18next-cli 1.100.1 is pinned in the translation-validation workflow for extraction, status reporting and lint.
- Locale resources are organized under assets/translations/<locale>/common.json. The 19 non-English resources contain 12 first-pass machine-assisted navigation drafts each; they are marked machine_draft / not_reviewed. The completeness percentage counts non-empty values only and does not mean human approval. Review status remains not_reviewed, and the English fallback remains active for missing values.
- Hosted Weblate setup and human-review workflow are documented in docs/I18N_WEBLATE_SETUP.md. Hosted Weblate is not yet connected to the owner's workspace; the owner must authorize the Hosted Weblate GitHub App and import the project.
- The automated completeness report checks exact locale membership, English source keys, resource-file presence, fallback behavior and Arabic/Urdu RTL metadata. Browser visual/keyboard RTL acceptance and full-page localization remain open.


## Translation draft status — 2 January 2027

- The 19 non-English common UI resources contain first-pass machine-assisted navigation labels (12 keys each).
- All target locales remain explicitly marked `machine_draft` / `not_reviewed` in `assets/translations/registry.json`.
- This is not qualified linguistic review, full-page localization, Hosted Weblate connection, or permission to publish translations.
