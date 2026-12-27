# Architecture

## Application boundary

One Next.js App Router application serves the storefront, customer customization, server API adapters, and authenticated administration. TypeScript strict mode and Zod schemas define the validation boundaries. React renders the customer experience; Tailwind CSS and shared CSS provide the visual system. There is no paid AI inference in product selection or customization.

Browser state is limited to cart drafts and immediate preview controls. The cart is not a source of truth for prices, payment status, production readiness, or shipment status. Server-side operations revalidate all submitted configurations and quantities.

## Storefront design decisions

- Product imagery, its color pairing, and its design action are kept together so the relationship is clear without scanning separate sections. Product links carry the selected palette into the designer.
- The shared versioned renderer supplies the two-line tag used in product examples, the designer, the bag, and SVG proofs. Larger text stays the main visual element; the botanical illustration is secondary.
- Customer copy focuses on decisions: wording, readable colors, dimensions, material, and ordering availability. Unapproved demonstration prices are not shown as selling prices, and internal setup requirements stay in operator documentation.
- Enlarged design review uses a native modal `dialog`, including Escape dismissal and return of focus to the opening control. This supports keyboard review without adding an unrelated interaction pattern.
- Palette combinations are color preferences and inspiration, not claims of available stock. Customer-defined names and screen references remain part of the saved design and require availability confirmation.

## Data and integrations

Supabase PostgreSQL stores order snapshots, order items, operator settings, inquiries, production state, shipping records, and transactional outbox entries. Supabase Auth establishes administrator identity; trusted `app_metadata.role` is verified server-side. Row-level security and service-only operations protect customer and order data. Supabase Storage is intended for controlled assets and production documents; it must never replace the validated CAD source with an inferred model.

Stripe Checkout owns sensitive payment entry. A verified Stripe webhook is the authority for payment completion. Redirecting to an order-confirmation route never marks an order paid. Webhook processing must be idempotent and transitions must preserve a paid order on retries. Stripe Tax is enabled only when explicitly configured for the merchant account.

Shippo provides rates, purchased labels, and carrier tracking through server-side calls. A rate response is not a purchased label. Shipment labels require authenticated operator action, an eligible paid order, and configured shipping details. Resend handles transactional email through a persistent outbox so email failure does not erase order state.

GBIF is a server-side taxonomy adapter with validated queries, caching, bounded requests, and rate limiting. Results retain identifiers and provenance. GBIF search does not supply a classification-match confidence score, so confidence remains null rather than an invented percentage. When Supabase is configured the adapter uses persistent database-backed limits. Before database connection it uses a bounded per-instance limiter so the taxonomy preview remains usable; this fallback does not provide distributed enforcement across serverless instances. Transactional operations still require persistent limits and fail closed without the database. Manual entry remains supported when GBIF is unavailable. Customers explicitly choose names and retain manual entry when a match is unavailable. Stylized illustration recommendations are deterministic and are not claims of diagnostic accuracy.

## Manufacturing boundary

The same versioned design configuration drives the SVG preview and development proof export. All selected vector paths, including built-in illustrations, are snapshotted with the design so later library edits do not alter an approved order. There is no STL or 3MF generation in this release. Exactly two text lines and one illustration are supported. Configuration snapshots must remain immutable after customer approval. The current front silhouette and typography rules are development approximations: no production-validated CAD, font, nozzle specification, or minimum printable stroke test was supplied. Text-fit estimation uses Arial-compatible heuristic widths. New version-2 designs share a nominal text size up to 7.2 mm across both lines, bounded at 4.2 mm in a 61 mm text region. Legacy version-1 designs preserve their original layout, 3.2 mm minimum, and black/yellow colors. Neither version establishes physical print validation.

Version 2 stores requested base and detail colors by name, exact hex reference, and reference/custom kind. The same values remain in each immutable `order_items.design` and in the order-level `manufacturing_spec.colorRequests` snapshot. Color requests are marked `requires_confirmation`; there is no filament inventory or automatic stock reservation. The detail color applies to the border, both text lines, and illustration.

No rear mounting channel has been reconstructed. The physically validated Coupon E geometry must be imported unchanged, reviewed against the source model, and versioned before any manufacturing export can become production approved. A manufacturing state or successful SVG export does not prove a model is printable.

## Release boundaries

Missing credentials cause integrations to fail closed; public browsing remains available. Demonstration prices and draft policies require operator review before accepting real payments. A Vercel preview verifies web delivery, not merchant readiness.

The initial deployment has no production database because the connected Supabase account listed no projects. The connected GitHub integration could not create repositories; the owner subsequently supplied the dedicated GitHub target. These limitations must not be reported as successful integrations.

## Official references consulted

- [Next.js installation and App Router](https://nextjs.org/docs/app/getting-started/installation)
- [Supabase server-side Next.js authentication](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Stripe Checkout fulfillment and webhooks](https://docs.stripe.com/checkout/fulfillment)
- [Shippo API reference](https://docs.goshippo.com/shippoapi/public-api/)
- [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email)
- [Vercel deployments](https://vercel.com/docs/deployments)

Implementation references should be revisited when upgrading locked dependencies or changing a provider API version.
