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
