# Release validation

The garden-slideshow update and existing storefront were checked on Node.js 24 in the task workspace.

- Prettier format check: passed.
- TypeScript strict type check: passed.
- Vitest: 57 unit and database tests passed, including a real PostgreSQL engine through PGlite for migration, access-control, payment, and workflow behavior.
- Optimized Next.js production build: passed.
- Playwright: all 44 desktop/mobile tests passed against the optimized production server.
- Automated axe checks: no violations under the selected WCAG 2 A/AA, 2.1 AA, and 2.2 AA rules on the homepage, designer, shop, product page, nonempty bag, checkout, enlarged-preview dialog, and garden slideshow in the tested desktop/mobile viewports. This is not a complete manual accessibility audit or certification.
- All 20 public/operator entry routes rendered successfully without horizontal viewport overflow in the tested desktop and mobile sizes. Unknown routes returned HTTP 404 with the custom not-found page.
- The new homepage was visually reviewed at 320, 390, 801, 900, 961, 1024, and 1440 pixel widths. Every slide preserves its full 3:2 image at mobile/tablet breakpoints, including the plaque edges. The hero copy, scene labels, and controls remain separate from the photographs. Earlier designer, product, saved-bag, and checkout visual checks remain applicable; their browser regressions also passed.
- Customer journeys checked manual text, accents and punctuation, optional quote removal, keyboard synonym approval, illustration choice, live preview, upright common names, text-fit rejection, approval reset, cart persistence, quantity changes, removal, and disabled prelaunch checkout.
- New color checks covered homepage-to-designer palette selection, reference and custom PETG color requests, invalid-hex rejection, contrast guidance, larger equally sized lettering, SVG download consistency, and saved color labels in the bag and checkout.
- Existing version-one cart items retain their original layout and black/yellow colors. The unit suite also requires byte-identical legacy SVG rendering.
- Both enlarged-preview triggers return keyboard focus after Escape. The actual-size region remains keyboard-focusable and horizontally reachable without overflowing the page.
- Slideshow checks covered all three images loading, previous/next wraparound, scene buttons, Enter/arrow/Home/End keyboard navigation, autoplay, explicit play/pause, desktop hover, persistent focus pause, genuine touchscreen taps, and reduced-motion preferences. Narrow-screen controls pass the selected WCAG 2.2 target-size rule.
- Service-boundary checks rejected cross-site writes and unsigned payment events.
- The actual GBIF taxonomy adapter returned HTTP 200 for `Abies alba`, with a matching result and recorded GBIF provenance. UI taxonomy tests separately use deterministic fixtures; they do not stand in for a live provider check.
- Public settings returned `commerceEnabled: false` and `pricingApproved: false`. Unapproved prices are hidden and the checkout does not accept payment.

## Image payload measurements

The three published 1536 × 1024 WebPs total 1,056,730 bytes (about 1.01 MiB) and contain no EXIF metadata. The first image loads eagerly with high fetch priority; the other scenes use lazy image loading. Next.js serves responsive optimized variants.

Measured first-scene response bodies from the local production server:

| Viewport and pixel density | Selected image width | Image response body |
| -------------------------- | -------------------- | ------------------- |
| 390 px, DPR 1              | 640 px               | 47,555 bytes        |
| 1440 px, DPR 1             | 1080 px              | 115,369 bytes       |
| 390 px, DPR 3              | 1200 px              | 135,863 bytes       |

These are asset-payload observations, not a Lighthouse score, field Core Web Vitals measurement, or a guarantee of network load time. Image provenance and source sizes are recorded in [asset provenance](ASSET-PROVENANCE.md).

## Remaining external verification

No remote Supabase database has been provisioned or migrated yet. The owner chose to connect a separate LuLu organization. PGlite tests validate SQL behavior locally; they do not establish a working remote Supabase deployment, Auth configuration, or Storage setup.

No real Stripe checkout, payment, refund, Shippo rate/label purchase, carrier tracking event, or Resend delivery was performed. Those credentials and business settings were not supplied. Commerce remains disabled by the code-level validated-renderer interlock as well as configuration gates.

Manufacturing assets and physical print verification remain outstanding. The owner has supplied three real product photographs in the conversation as visual references; their original files are not in the repository. They do not supply validated CAD or mounting geometry. The generated garden scenes are clearly disclosed and do not change the shared versioned SVG renderer. The supplied prompt ended mid-section at the nozzle requirement. The development renderer must not be treated as validated CAD. Requested PETG colors are preferences, not inventory reservations.

The local Cloud test server uses inherited networking configuration and needs a manual restart after the environment wakes. A protected Vercel preview is the hosted review target. Deployment and GitHub CI results must be checked independently of the local results above and matched to the exact Git revision.
