# Asset provenance and manufacturing source of truth

## Supplied assets

The initial `/workspace` inventory contained no owner-provided CAD, STEP, STL, 3MF, SVG, manufacturing proofs, product photography, or validated Coupon E mounting profile. There was no existing application checkout. No production geometry has been inferred from text and represented as validated.

## Owner-provided photographic references

After the initial workspace inventory, the owner supplied three photographs in the conversation: a finished tag front, tag backs with two wire stake legs, and a printer plate holding tags. These are now available as visual references. At the time of this documentation update, the original photographs are present only in the conversation; no original-photo file has been saved in the project, and no local source filename is claimed.

The photographs show a central raised arch above flat shoulders, a small botanical icon centered at the top, bold raised lettering in a black-and-white treatment, and two wire legs behind the plaque. These details guide the promotional imagery in this update. The black-and-white appearance is an observed color treatment, not a replacement for the original black/yellow manufacturing specification or proof of stocked filament colors.

The photographs are not CAD files, dimensional measurements, or evidence that an inferred mounting channel matches the validated Coupon E profile. They do not independently verify nozzle settings, font outlines, fit tolerances, or outdoor performance. No mounting geometry is reconstructed from the images, and the shared versioned SVG renderer and saved customer designs are unchanged by this imagery-only update.

## Application-created assets

- LuLu wordmark and botanical mark: original vector/typographic composition created for this project.
- Botanical illustration library: original simplified vector paths created for this project; stylized category illustrations, not scientific identification plates.
- Product marker SVG: original development rendering derived from the supplied front dimensions. Version 1 preserves the initial black/yellow palette and layout; version 2 adds larger text and customer-requested PETG color references. It is not an approved CAD model or a validated printing file.
- Editorial decorations: original SVG/CSS artwork, where used.

The application does not incorporate fabricated customer reviews, unverified certifications, the owner's biography, or an invented business address. No AI inference service is used during checkout.

## Generated garden-scene assets

The following three promotional scenes were created with `image_gen` using the owner-provided chat photographs as product-appearance references. They are generated garden and arboretum settings, not photographs of documented customer plantings or evidence of real installations. The homepage identifies them as “AI-generated garden scenes based on LuLu product photos.”

| Published asset                            | Scene and displayed tag                                                    | Dimensions  | File size     |
| ------------------------------------------ | -------------------------------------------------------------------------- | ----------- | ------------- |
| `public/images/garden/conifer-garden.webp` | Conifer garden; black/light tag labeled “Pinus parviflora” / “Aoi”         | 1536 × 1024 | 360,654 bytes |
| `public/images/garden/arboretum-path.webp` | Arboretum path; black/light tag labeled “Abies koreana” / “Ice Breaker”    | 1536 × 1024 | 409,978 bytes |
| `public/images/garden/garden-border.webp`  | Garden border; forest/ivory tag labeled “Acer palmatum” / “Japanese maple” | 1536 × 1024 | 286,098 bytes |

The generation workflow retained the final PNG sources in the task workspace, outside the application repository:

- Conifer garden: `/workspace/generated_images/exec-f4584114-033f-4891-98c6-6bb4642c4415.png`.
- Arboretum path: `/workspace/generated_images/exec-77943ac5-f075-44a9-8490-d8a3ea339d49.png`.
- Garden border: `/workspace/generated_images/exec-45e1ed56-82a7-4cae-9a8a-6822b45439f3.png`.

The garden-border image was finalized through `image_gen` with the common-name second line “Japanese maple.” The final PNGs were encoded to WebP with Sharp at quality 90; dimensions and framing were preserved. Published file dimensions and sizes were checked against the local assets.

These are fixed marketing images, separate from the deterministic SVG preview and proof system. They do not update with customer color or wording choices, certify botanical identification, establish a physical color match, or validate manufacturing geometry. The photograph-inspired silhouette in these scenes does not change the existing saved renderers or authorize reconstruction of the rear mounting channel. Image generation took place during this content update, not during customer customization or checkout.

## Product specifications supplied by the owner

95 × 45 mm plaque; 5.0 mm base; 0.8 mm raised features; 5.8 mm overall thickness; arched upper silhouette; rounded corners; raised perimeter border; black PETG base and yellow PETG text/border/illustration; two-color FDM; Bambu Lab H2S. Digital reference colors are `#000000` and `#FFD600`.

A later customer direction expanded customization to other available PETG colors and larger, more prominent lettering. Version 2 records requested base/detail colors while retaining the original black/yellow option. Curated color swatches and pairings are screen references, not a verified filament inventory. Physical availability and material-specific print results still require confirmation.

The supplied 2.8 mm staple diameter, 30 mm staple outside width, 3.2 mm channel width, and 3.0 mm channel depth are reference metadata only. They are insufficient to reconstruct the concealed rear mounting system. Coupon E CAD remains the required source of truth.

## Required before manufacturing release

1. Owner-supplied validated CAD/3MF and Coupon E geometry, with a version identifier and file checksum.
2. Approved front silhouette, border, safe text region, and illustration placement.
3. Licensed manufacturing font files and validated nozzle/layer/stroke parameters.
4. Physical proofs for representative short, long, accented, hybrid, and cultivar names.
5. Outdoor material/performance claims supported by the owner's evidence.
6. Durable original-photo files and permission records for any owner photographs published directly. The three current source photos are chat-only references. Any biographical material still requires owner approval.

The user brief ended during section 8 at “approved CAD model and nozzle.” The unsupplied continuation is an outstanding requirement, not an implemented specification.

## Interface dependencies

Interface icons use the pinned `lucide-react` package under its ISC license. The botanical product illustrations and brand mark are original paths in this repository. Typography uses installed system Georgia/Times and Arial/Helvetica fallbacks; no commercial font files are distributed. Physical manufacturing still requires separately approved, properly licensed font assets.
