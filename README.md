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
