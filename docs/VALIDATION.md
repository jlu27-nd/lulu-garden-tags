# Initial release validation

The final application source was checked on Node.js 24 in the task workspace.

- Prettier format check: passed.
- TypeScript strict type check: passed.
- Vitest: 49 unit and database tests passed, including a real PostgreSQL engine through PGlite for migration, access-control, payment, and workflow behavior.
- Optimized Next.js production build: passed.
- Playwright: 20 tests passed against the production server, covering Chromium desktop and mobile layouts.
- Automated axe checks: no violations under the selected WCAG 2 A/AA and 2.1 AA rules on the homepage and configurator in both viewports. This is not a complete manual accessibility audit.
- All 20 public/operator entry routes rendered successfully without horizontal viewport overflow in the tested desktop and mobile sizes. Unknown routes returned HTTP 404 with the custom not-found page.
- Customer journeys checked manual text, accents and punctuation, optional quote removal, keyboard synonym approval, illustration choice, live preview, upright common names, text-fit rejection, approval reset, cart persistence, quantity changes, removal, and disabled prelaunch checkout.
- Service-boundary checks rejected cross-site writes and unsigned payment events.
- The server responded on its non-loopback address. The actual GBIF taxonomy adapter returned HTTP 200 for `Abies alba` and a matching result with recorded provenance. UI taxonomy tests separately use deterministic fixtures; they do not stand in for a live provider check.

## Remaining external verification

No remote Supabase database has been provisioned or migrated yet. The owner chose to connect a separate LuLu organization. PGlite tests validate SQL behavior locally; they do not establish a working remote Supabase deployment, Auth configuration, or Storage setup.

No real Stripe checkout, payment, refund, Shippo rate/label purchase, carrier tracking event, or Resend delivery was performed. Those credentials and business settings were not supplied. Commerce remains disabled by the code-level validated-renderer interlock as well as configuration gates.

Manufacturing assets and physical print verification remain outstanding. The supplied prompt ended mid-section at the nozzle requirement. The development SVG renderer must not be treated as validated CAD.

The local Cloud test server uses inherited networking configuration and needs a manual restart after the environment wakes. The Vercel deployment, once ready, is the intended hosted deliverable. Deployment and GitHub CI status must be checked separately from the local results above.
