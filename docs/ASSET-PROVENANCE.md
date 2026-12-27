# Asset provenance and manufacturing source of truth

## Supplied assets

The initial `/workspace` inventory contained no owner-provided CAD, STEP, STL, 3MF, SVG, manufacturing proofs, product photography, or validated Coupon E mounting profile. There was no existing application checkout. No production geometry has been inferred from text and represented as validated.

## Application-created assets

- LuLu wordmark and botanical mark: original vector/typographic composition created for this project.
- Botanical illustration library: original simplified vector paths created for this project; stylized category illustrations, not scientific identification plates.
- Product marker SVG: original development rendering derived from the supplied front dimensions. Version 1 preserves the initial black/yellow palette and layout; version 2 adds larger text and customer-requested PETG color references. It is not an approved CAD model or a validated printing file.
- Editorial decorations: original SVG/CSS artwork, where used.

The application does not incorporate fabricated customer reviews, unverified certifications, the owner's biography, or an invented business address. No AI inference service is used during checkout.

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
6. Original or licensed product photography and any owner-approved biographical material.

The user brief ended during section 8 at “approved CAD model and nozzle.” The unsupplied continuation is an outstanding requirement, not an implemented specification.

## Interface dependencies

Interface icons use the pinned `lucide-react` package under its ISC license. The botanical product illustrations and brand mark are original paths in this repository. Typography uses installed system Georgia/Times and Arial/Helvetica fallbacks; no commercial font files are distributed. Physical manufacturing still requires separately approved, properly licensed font assets.
