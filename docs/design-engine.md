# Design engine and botanical data

`src/lib/design.ts` is the single rendering and validation entry point used by the live preview, cart snapshots, and administrative SVG proof export. It is deterministic for a given version-1 configuration and artwork snapshot. Keep version 1 immutable once approved orders exist; introduce a new versioned renderer when changing geometry, fonts, layout, or built-in artwork.

## What is implemented

- Two and only two SVG text lines, black `#000000` and yellow `#FFD600`, nominal 95 × 45 mm front view.
- Botanical italics with quoted cultivar text kept upright; a common-name override uses upright type.
- Personal spelling, capitalization, apostrophes, accents, and punctuation are preserved. Removing enclosing cultivar quotes is an explicit opt-in and does not change the original stored line 2.
- A versioned Zod configuration, shared validation, escaped SVG text and attributes, persistent browser cart, quantity limits, and server-sourced prices.
- 24 original vector icons authored for this project in `illustrations.ts`. These are stylized illustrations, not botanical identification plates. No licensed photos, external illustrations, or AI inference are used by the configurator.
- Admin-added path-only artwork: the public library endpoint returns sanitized entries; matching checks species, then genus, family, category, and a general leaf fallback. A customer can override the recommendation. All artwork, including built-in paths, is stored in each approved configuration snapshot. Checkout compares snapshots against the current approved library and asks for reapproval if an illustration has changed; it does not silently replace the approved artwork.
- Keyboard-operated botanical autocomplete (arrow keys, Enter, Escape), accessible labels, enlarged text reference, an approximate CSS actual-size view, and a clearly unavailable rear view.

## Manufacturing limitations

This is a **development proof renderer, not a production CAD export**. No source CAD, Coupon E mounting model, 3MF, tested typeface, nozzle specification, or print proof was present in the initial workspace. The rear mounting geometry is intentionally not reconstructed. An uploaded file alone does not connect its geometry to this renderer.

The front silhouette and border are approximate. Arial/Helvetica fallback type is used. Text sizing estimates glyph widths and prevents a line from shrinking below a provisional 3.2 mm font size. This is not measured cap height or minimum printable stroke width. It cannot establish nozzle compatibility, glyph availability, layer adhesion, outdoor lifetime, or fit to the approved model. Long text is blocked before it enters the basket; manual/unverified taxonomy is allowed with visible disclosure.

A manufacturing engineer must supply and approve the original geometry, font assets and shaping/outline conversion, print-profile constraints, text bounds, illustration strokes, and physical test coupons before a production renderer can be enabled. SVG exports contain live text and are labeled `DEVELOPMENT`; no STL, 3MF, slicer job, or mounting channel is generated. Rendering approved files with a different font installation can change glyph appearance.

## GBIF adapter

`GET /api/taxonomy?q=...` validates 2–100 characters, searches the GBIF species API, deduplicates canonical names, and resolves accepted names for synonyms. Synonyms require an explicit customer choice before changing displayed text. The response preserves original input, selected scientific name, accepted name, genus, specific epithet, family, taxon identifier, source, validation status, and confidence.

Confidence is `null` because the search endpoint does not produce a match confidence score; no score is invented. A GBIF accepted-name status is not evidence that the customer has correctly identified their specimen. Search uses a 24-hour server fetch cache plus bounded per-instance response cache, five-second network timeout, and the backend's shared PostgreSQL rate limiter when configured. Without a database, taxonomy alone uses a bounded per-instance in-memory limiter in development and production. This is a preview fallback, not distributed rate-limit enforcement across Vercel instances. Transactional operations require durable PostgreSQL rate-limit storage and fail closed without it. Manual entry remains available when taxonomy search fails. Configure trusted proxy headers appropriately when deploying outside Vercel.

References consulted: [GBIF Species API](https://techdocs.gbif.org/en/openapi/v1/species), [live species search](https://api.gbif.org/v1/species/search?q=Abies%20concolor&limit=1).

## Verification

`tests/design.test.ts` checks deterministic exports, exact line count, XML escaping, optional quote handling, upright cultivars and hybrid notation, whitespace/newline/fit validation, manual-entry warnings, persisted-cart validation, all illustration categories, matching precedence, and rejection of executable SVG markup. The Playwright suite covers the customer interaction and cart journey.
