# Design engine and botanical data

`src/lib/design.ts` is the single rendering and validation entry point used by the live preview, cart snapshots, and administrative SVG proof export. It dispatches by configuration version and is deterministic for a given stored configuration and artwork snapshot. New designs use version 2, with larger shared-size text and requested PETG colors. Existing version-1 designs retain their original layout and black/yellow palette. Preserve both versioned renderers once their designs are approved; introduce a new version when changing geometry, fonts, or layout.

## What is implemented

- Two and only two SVG text lines and one botanical illustration in a nominal 95 × 45 mm front view. Version 2 uses the customer’s requested base and detail colors; version 1 retains black `#000000` and yellow `#FFD600`.
- Version-2 lettering uses a shared size for both lines, up to 7.2 mm nominal font size in a 61 mm text region. It scales down together to a 4.2 mm minimum; text that cannot fit at that size is rejected. The illustration is visually secondary to the names.
- Botanical italics with quoted cultivar text kept upright; a common-name override uses upright type.
- Personal spelling, capitalization, apostrophes, accents, and punctuation are preserved. Removing enclosing cultivar quotes is an explicit opt-in and does not change the original stored line 2.
- A versioned Zod configuration, shared validation, escaped SVG text and attributes, persistent browser cart, quantity limits, and server-sourced prices.
- 24 original vector icons authored for this project in `illustrations.ts`. These are stylized illustrations, not botanical identification plates. No licensed photos, external illustrations, or AI inference are used by the configurator.
- Admin-added path-only artwork: the public library endpoint returns sanitized entries; matching checks species, then genus, family, category, and a general leaf fallback. A customer can override the recommendation. All artwork, including built-in paths, is stored in each approved configuration snapshot. Checkout compares snapshots against the current approved library and asks for reapproval if an illustration has changed; it does not silently replace the approved artwork.
- Keyboard-operated botanical autocomplete (arrow keys, Enter, Escape), accessible labels, enlarged text reference, an approximate CSS actual-size view, and a clearly unavailable rear view.

## Manufacturing limitations

This is a **development proof renderer, not a production CAD export**. No source CAD, Coupon E mounting model, 3MF, tested typeface, nozzle specification, or print proof was present in the initial workspace. The rear mounting geometry is intentionally not reconstructed. An uploaded file alone does not connect its geometry to this renderer.

The front silhouette and border are approximate. Arial/Helvetica fallback type is used. Text sizing estimates glyph widths. Version 2 uses the shared 7.2 mm maximum and 4.2 mm minimum described above. Preserved version-1 designs retain their original independent 5.2/4.8 mm desired sizes, 52 mm text region, and 3.2 mm minimum. These are nominal SVG font sizes, not measured cap height or minimum printable stroke width. It cannot establish nozzle compatibility, glyph availability, layer adhesion, outdoor lifetime, or fit to the approved model. Long text is blocked before it enters the basket; manual/unverified taxonomy is allowed with visible disclosure.

A manufacturing engineer must supply and approve the original geometry, font assets and shaping/outline conversion, print-profile constraints, text bounds, illustration strokes, and physical test coupons before a production renderer can be enabled. SVG exports contain live text. The version-2 SVG metadata says `Not production-validated CAD; mounting geometry is not generated.` The customer download is named `lulu-garden-tag-proof.svg`; the admin endpoint uses `DEVELOPMENT-proof-<item-id>.svg`. Version-1 output keeps its original development description unchanged. No STL, 3MF, slicer job, or mounting channel is generated. Rendering approved files with a different font installation can change glyph appearance.

## GBIF adapter

`GET /api/taxonomy?q=...` validates 2–100 characters, searches the GBIF species API, deduplicates canonical names, and resolves accepted names for synonyms. Synonyms require an explicit customer choice before changing displayed text. The response preserves original input, selected scientific name, accepted name, genus, specific epithet, family, taxon identifier, source, validation status, and confidence.

Confidence is `null` because the search endpoint does not produce a match confidence score; no score is invented. A GBIF accepted-name status is not evidence that the customer has correctly identified their specimen. Search uses a 24-hour server fetch cache plus bounded per-instance response cache, five-second network timeout, and the backend's shared PostgreSQL rate limiter when configured. Without a database, taxonomy alone uses a bounded per-instance in-memory limiter in development and production. This is a preview fallback, not distributed rate-limit enforcement across Vercel instances. Transactional operations require durable PostgreSQL rate-limit storage and fail closed without it. Manual entry remains available when taxonomy search fails. Configure trusted proxy headers appropriately when deploying outside Vercel.

References consulted: [GBIF Species API](https://techdocs.gbif.org/en/openapi/v1/species), [live species search](https://api.gbif.org/v1/species/search?q=Abies%20concolor&limit=1).

## Verification

`tests/design.test.ts` checks deterministic exports, exact line count, XML escaping, optional quote handling, upright cultivars and hybrid notation, whitespace/newline/fit validation, manual-entry warnings, persisted-cart validation, all illustration categories, matching precedence, and rejection of executable SVG markup. The Playwright suite covers the customer interaction and cart journey. `tests/backend-manufacturing-colors.test.ts` checks exact per-item color requests, independent snapshots, and original version-1 color references. Test counts and the latest executed browser results belong in `docs/VALIDATION.md`.

## Version 2: legibility and requested PETG colors

New designs use `version: 2`. The original `version: 1` schema and rendering remain supported; `tests/fixtures/design-v1.json` and `tag-v1.svg` capture the previous output and the regression test requires byte-identical rendering. Existing browser carts continue to load without changing their approved appearance.

Version 2 increases both text lines to a shared nominal 7.2 mm font size where they fit, reduces the illustration's visual weight, and gives lettering a 61 mm-wide region. Both lines scale together for longer text, bounded at 4.2 mm; names that cannot fit are rejected. These remain illustrative font metrics, not nozzle/cap-height/physical-production validation. The front outline remains approximate and the rear CAD has not been invented or modified.

Version 2 stores `colors.base` and `colors.detail`, each with a `name`, six-digit `hex`, and `kind` (`reference` or `custom`). Detail color applies to both text lines, illustration, and border. Ten curated color references and four pairings are examples of customer preferences, not inventory. A customer can request any named PETG color and supply a screen reference. Availability must be confirmed before production. Color names and XML attributes are escaped in SVG exports. Color requests remain part of `order_items.design`. The checkout also records them per item in `orders.manufacturing_spec.colorRequests`, including exact names, hex references, reference/custom kind, quantity, and `requires_confirmation` availability. These records are requests, not stock reservations or production approvals. See the operator guide for the record layout and current admin limitations.

The configurator estimates digital contrast using the standard sRGB relative-luminance formula and shows guidance below 4.5:1. This is guidance about the chosen screen references; it makes no guarantee about manufactured material under outdoor lighting and does not block a customer's intentional color preference.

The public designer supports optional `palette`, `line1`, `line2`, and built-in `illustration` query parameters for product links. Only known palette IDs and validated single-line text initialize the form. These links never preapprove a design.
