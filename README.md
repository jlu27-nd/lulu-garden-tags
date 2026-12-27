# LuLu Garden Tags

A Next.js App Router storefront and operations application for customizable botanical garden markers. The source includes a live SVG configurator with prominent two-line text and requested PETG base/detail colors, persistent browser cart, Supabase-backed commerce and administration, Stripe Checkout, GBIF taxonomy search, and shipping/email adapters.

**This is a development release, not an approved manufacturing or commercial launch.** The initial workspace contained no validated CAD, Coupon E geometry, 3MF, product photographs, or manufacturing proofs. Three owner-provided photographs have since been supplied in the conversation as visual references; their original files are not stored locally, and they do not replace the missing manufacturing assets. The shared SVG product previews remain digital renderings. The homepage also uses three clearly labeled, generated garden scenes based on the owner’s photo references; see [asset provenance](docs/ASSET-PROVENANCE.md) for their separate source history. Checkout remains unavailable until a validated manufacturing renderer is integrated and its required services and business approvals are configured. Credentials or admin approval flags alone cannot enable this illustrative renderer for paid orders. No payment or shipment is simulated as successful.

New designs use the version-2 renderer. Saved version-1 designs keep their original appearance. Color choices are preferences awaiting availability confirmation, not inventory claims.

## Local development

Use Node.js 24 and npm:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

The storefront runs at `http://localhost:3000`. Most public pages and the configurator work without provider credentials. Production-backed actions report a clear unavailable state until configured.

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Never place private keys in `NEXT_PUBLIC_*` variables or commit `.env.local`.

## Documentation

- [Architecture and boundaries](docs/ARCHITECTURE.md)
- [Operator setup, launch gates, and deployment](docs/OPERATIONS.md)
- [Versioned design engine and requested colors](docs/design-engine.md)
- [Asset provenance and manufacturing limitations](docs/ASSET-PROVENANCE.md)
- [Verified checks and external dependencies](docs/VALIDATION.md)

GitHub Actions runs type checking, unit tests, a production build, and Chromium desktop/mobile end-to-end tests. Vercel should deploy reviewed Git commits after a repository is connected. The initial source can also be deployed through Vercel's authenticated deployment API.
