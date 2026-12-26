# AERIAL X Notion content model

This repository uses a static, public-safe catalogue snapshot at `data/centres.json`. The structured records are modelled on the connected Notion database **AERIAL X — AI Centres**: https://app.notion.com/p/442c5d3bd8978114af91f3d8857537a0

The website does not call Notion from browser JavaScript and does not contain a Notion token. GitHub Pages is static, so live Notion synchronisation is not enabled. The JSON is a reviewed repository snapshot, not a live API feed.

## Centre record contract

| Field | Type | Notes |
|---|---|---|
| number | integer | Official Centre number; sort key |
| name | string | Official catalogue name |
| specialist | string or null | Null when no specialist AI identity is assigned |
| domain | string | Domain category |
| promise | string | Short public promise |
| capabilities | string[] | Search/filter tags |
| collaborates | string | Documented relationships |
| outcome | string | Intended customer outcome, not a guarantee |
| status | string | Planning identity or documented |
| visual | string | Controlled visual type |
| public | boolean | Public export gate |

## Notion database

The connected private workspace contains the **AERIAL X — AI Centres** database with typed properties for centre number, official name, specialist identity, domain, promise, explanation, capabilities, collaborations, outcome, quality checks, tools/workflows, intended users, catalogue status, public visibility, visual type and accent. Eight public-safe records were seeded from the existing repository catalogue. IGRIS is the repository's Centre 11 identity; Internet Web and Knowledge Library have no assigned specialist identity.

## Additional recommended collections

Platform Systems; Roles and Authority; Workspaces; Use Cases; Security Controls; Release Information; Device Compatibility; Chipset Examples; Desktop Host Requirements; CHASE Requirements; Customer Access Steps. Keep these as separate typed collections with explicit Public/Private visibility. Do not add secret or entitlement fields to public exports.

## Secure update workflow

1. Edit the canonical Notion record.
2. Review Public Visibility and catalogue/deployment status.
3. A protected exporter (not a browser token) reads the approved data source.
4. Validate required fields, enums, centre-number uniqueness and public visibility.
5. Strip private fields, file URLs, credentials, account identifiers and operational data.
6. Generate `data/centres.json` and validate it against the schema.
7. Commit the generated snapshot; retain the last known-good export on Notion/API failure.
8. Verify GitHub Pages after deployment.

No protected exporter credential or backend has been provisioned. Therefore this repository currently uses a manually reviewed static snapshot. Never add Notion credentials to GitHub Pages or commit them.

## Public/private boundary

Public: approved catalogue descriptions, capability tags, intended outcomes, published release facts and public requirements.

Private: credentials, signing keys, customer records, session tokens, release binaries, private URLs, entitlement data, access grants, internal notes and infrastructure secrets.

## Presentation implementation

The website uses semantic sections, native CSS scroll snapping, a vanilla JavaScript navigation layer, accessible progress controls, a reading-mode escape hatch and a searchable Centre gallery. If JavaScript fails, the document remains readable and all Centre content stays in the page. Reduced-motion preferences disable smooth scrolling. No animation library is used.


## Connected Notion database references

- AI Centres: https://app.notion.com/p/442c5d3bd8978114af91f3d8857537a0
- Platform Reference (platform systems, authority, use cases, security, release, compatibility, chipset examples, host, CHASE and access steps): https://app.notion.com/p/442c5d3bd8978167afa4c7190ba3a403
- Setup and update guide: https://app.notion.com/p/442c5d3bd89781dfb721feae2aa69bf6
