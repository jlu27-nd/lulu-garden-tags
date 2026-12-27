# Operator and deployment guide

## Current release status

This repository is a development release. Demonstration prices remain internal and are hidden from the storefront until `pricingApproved` is enabled in settings. The configurator and persistent browser cart work without service credentials. Orders, inquiries, administrator changes, shipping purchases, and email delivery require the configured backend; unavailable services are never reported as successful.

An authorized Vercel project named `lulu-garden-tags` was created in the connected Jon Lu LLC team. The project uses Next.js and Node.js 24. Its default Vercel authentication protection is retained. A project is not itself a successful deployment; deployment results are recorded separately after the build completes.

The owner supplied the empty GitHub repository `jlu27-nd/lulu-garden-tags` after the connected integration lacked repository-creation permission. The repository is public and the connected identity has administrator access. Source control is configured to use this exact repository. No secrets or local inquiry data are included in source control.

No accessible Supabase projects were present at initial discovery. The owner chose to connect or create a separate LuLu Supabase organization. Provisioning remains pending that connection. Do not use another business’s organization.

## Launch gates

The code also hard-locks commerce with `VALIDATED_RENDERER_AVAILABLE=false`. An engineer must integrate and review the validated CAD/font rendering workflow before changing that constant; administrative checkboxes alone cannot authorize the development renderer for paid orders.

Keep commerce disabled until every gate is reviewed:

- Import and preserve the validated Coupon E CAD and approved manufacturing assets. Record their source, version, and checksum. Do not approve the current conceptual rendering as production geometry.
- Obtain the rest of the manufacturing brief, including nozzle, minimum printable feature sizes, font approval, and tested text-fit limits. Validate the larger version-2 lettering separately; do not assume the original version-1 layout is its production approval.
- Confirm requested PETG colors against actual filament availability and material-specific print checks. Reference swatches and custom names do not represent stocked inventory.
- Approve pricing, shipping charges, operating currency, supported destinations, production lead times, returns, privacy terms, business address, and contact email.
- Configure Supabase, run the migration, establish an operator account and admin role, and verify row-level security with a non-admin account.
- Configure Stripe test mode, the signature-verified webhook, and tax settings. Complete successful, failed, delayed, and replayed event tests before enabling live keys.
- Configure Shippo test mode, a verified sender address, supported parcel specifications, and carriers. Purchase a test label and verify tracking before allowing live label purchases.
- Verify the Resend sender domain and transactional templates. Exercise retries and confirm that an email failure does not change paid order state.
- Review accessibility with keyboard and screen reader testing, including long names, diacritics, browser zoom, and mobile layouts.
- Configure production secrets in Vercel, backups in Supabase, domain/DNS, monitoring, and a tested rollback procedure.

## Setup sequence

1. Copy `.env.example` to `.env.local` for local development and supply values directly in the environment or secret manager. Never send secret values in chat or commit them.
2. Create a dedicated Supabase project in the user-selected organization and region. Obtain the project URL, publishable/anon key, and server-only service-role key. Wait for the project to be healthy before applying `supabase/migrations`.
3. Apply the checked-in SQL migration using the Supabase CLI or dashboard SQL editor. Review the tables, RLS, storage bucket, and server-only database functions after applying it. Customer tables deny direct client access; server routes mediate reads and writes.
4. Create an operator through Supabase Auth, then set that specific user’s trusted `app_metadata.role` to `admin` using the Supabase Admin API or dashboard under owner control. Public registration must never create an administrator.
5. Configure provider credentials and webhook endpoints. Use separate test and production provider accounts/keys where offered.
6. Enter business settings through `/admin`, including reviewed pricing and approved geometry metadata. Keep approval flags false until evidence exists.
7. Run all local checks, deploy a protected Vercel preview, and run the same critical flows against the deployed environment.
8. Connect the GitHub repository to Vercel. Require the `Quality checks` workflow on protected main before release. Avoid exposing deployment secrets to untrusted pull requests.

## Daily operator workflow

Review new paid orders in the admin queue. Inspect the exact stored two-line text, selected illustration, and base/detail color requests before manufacturing. Keep unverified taxonomy visible and preserve the customer's chosen text. A species synonym must not cause a silent name change.

Only move eligible paid orders through the supported production statuses. Retain the approved design snapshot and source geometry version used for each batch. Do not print from a conceptual SVG alone.

After quality control, obtain shipping rates, purchase a label deliberately, and record the returned tracking details. Re-check the order before retrying a failed label request to avoid duplicate purchases. Tracking is based on carrier data and may update later than the physical handoff.

`vercel.json` schedules email processing hourly and tracking refresh every six hours. Vercel Cron runs only on production deployments, so the initial preview does not execute these schedules. Configure `CRON_SECRET` in the production environment before release; Vercel includes it automatically as `Authorization: Bearer <CRON_SECRET>`. Missing authentication/provider setup fails closed. No secret is stored in the schedule definition or source repository.

Review email outbox failures. Provider outages should be retried through the supported admin operation after checking the last error; do not mark messages sent manually merely to clear a queue.

## Understanding color requests on an order

The authoritative per-item design is `order_items.design`. Version 2 includes `colors.base` and `colors.detail`; each has the customer’s exact `name`, six-digit `hex`, and `kind` (`reference` or `custom`). Detail color is used for the lettering, border, and botanical illustration. Version-1 items preserve the original Black `#000000` base and Yellow `#FFD600` details without modifying their saved configuration.

Checkout additionally calls `manufacturingColorRequests` and stores an order-level summary in `orders.manufacturing_spec.colorRequests`:

| Field           | Meaning                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------- |
| `itemIndex`     | Zero-based position in the original checkout request; this is not an order-item database ID. |
| `designVersion` | The renderer version used by this design.                                                    |
| `quantity`      | Number of tags requested with this design.                                                   |
| `material`      | `PETG`.                                                                                      |
| `base`          | Exact requested base `name`, `hex`, and `kind`.                                              |
| `raised`        | Exact requested detail `name`, `hex`, and `kind`.                                            |
| `availability`  | Always `requires_confirmation` in this release.                                              |

For example, a requested base named “My sea-green PETG” with `#1A6B62` remains distinct from the curated “Forest” reference. Do not substitute either its name or color without customer approval. Screen references are not a guarantee of an exact physical color match.

The authenticated `/api/admin/orders` response includes the order-level manufacturing snapshot and each stored order-item design. The admin queue shows each item’s wording, requested base and raised-detail color names and hex references, and a downloadable SVG proof. These labels come directly from that item’s saved design, including original Black/Yellow references for version 1. There is no stock tracking or color-availability confirmation checklist yet; use the proof to review placement and confirm material availability separately. Do not correlate items by the order of nested database results: `itemIndex` refers only to the original checkout request. Confirm filament availability separately before authorizing production. The global manufacturing launch interlock remains unchanged.

## Deployment and rollback

For normal ongoing deployments, use Vercel Git integration with protected branches and required CI checks. A non-main branch produces a preview. Production release requires the launch gates above; setting environment credentials alone does not prove the shop is ready.

Before release, record the Git commit, Vercel deployment ID, migration version, and test results. For an urgent application rollback, use Vercel's deployment rollback to a previously verified production build. Do not blindly reverse database migrations: restore compatibility first and preserve order data. Test backups and recovery independently of application rollback.

## Known operational limitations

- Provider credentials, verified sender domains, live payment methods, shipping account configuration, legal content, and validated physical manufacturing assets are external dependencies.
- The initial automated suite validates application behavior in an unconfigured environment. It does not establish successful Stripe, Supabase, Shippo, or Resend integration until provider-backed tests are run.
- Tax collection depends on the merchant's Stripe Tax configuration and legal registrations; a software flag does not establish tax compliance.
- Product renderings and stylized plant artwork do not assert manufacturing validation or botanical diagnostic precision.
