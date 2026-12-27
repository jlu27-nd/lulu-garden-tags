# Storefront and customization update

The storefront now leads with the product, personalization options, and a direct path into the designer. The homepage now opens with a three-scene garden slideshow based on owner-provided product-photo references. Studio-style product illustrations and interactive color pairings remain in the color section and product experience, alongside readable specifications. Navigation and support pages use direct customer language. Unapproved demonstration prices are hidden, and the bag and checkout clearly state that ordering has not opened.

## Design version 2

New designs use larger, equally sized text lines and a smaller botanical illustration. Both lines start at 7.2 mm and reduce together when needed; names that cannot fit the provisional layout are rejected instead of being rendered below its minimum. These are digital layout measurements, not a physical print validation.

Customers can select separate plaque and detail colors from named reference swatches or request another PETG shade using a name and hex reference. Reference swatches are suggestions, not inventory. The preview warns when chosen colors have low screen contrast; material availability and physical color must be confirmed before production.

The SVG preview, downloadable design proof, browser bag, and checkout share the stored color configuration. Saved version-one designs keep their original black/yellow palette, geometry, and lettering layout. A byte-for-byte legacy SVG fixture protects that behavior. The enlarged preview opens a keyboard-accessible dialog and returns focus to its trigger when closed.

## Operational limits

Paid commerce remains locked. The physical Coupon E geometry, production font and nozzle constraints, approved material/color inventory, and physical print verification are still required. The earlier workspace and connected-asset search found no matching owner CAD or product photographs. The owner has since supplied three real product photographs in the conversation as visual references. Their originals are not stored in this repository, and they do not supply or validate CAD or mounting geometry. The current front SVG is an illustrated development model, and no validated rear model or printer-ready STL/3MF export is provided.

A separate LuLu Supabase organization/project, provider credentials, approved pricing and legal/business settings, and provider-backed integration tests remain outstanding. This update does not claim those integrations or manufacturing dependencies are complete. See [validation](VALIDATION.md), [operations](OPERATIONS.md), and [design engine](design-engine.md) for the evidence and release gates.

## Owner-photo reference update

Three owner-provided chat photographs now inform the visual direction: the finished tag front, backs with two wire stake legs, and tags on a printer plate. The visible shape has a central raised arch and flat shoulders, a small botanical icon at the top center, and bold black-and-white raised lettering. These are visual references rather than measured manufacturing geometry. This imagery update does not change the shared versioned SVG renderer, stored design configurations, or the manufacturing launch interlock.

## Garden-scene homepage hero

The initial hero was replaced with `GardenHero`, featuring generated conifer-garden, arboretum-path, and garden-border scenes. The images are clearly identified as generated settings based on LuLu product photos; they do not represent documented real plantings. Final WebP assets are stored in `public/images/garden/`, with their generation sources and encoding recorded in [asset provenance](ASSET-PROVENANCE.md).

The interactive `ProductPortrait` moved into the existing color section, preserving palette selection without placing a second large product hero immediately after the slideshow. Wording examples remain a separate explanation of personalization. The main design action stays beside the garden imagery.

Slideshow controls provide previous/next selection, individual scene buttons, and play/pause. Automatic rotation pauses for interaction and is disabled for reduced-motion preferences. This content update leaves the shared saved-design renderer, manufacturing source requirements, and paid-commerce launch gates unchanged. Browser and accessibility test results are recorded separately in [validation](VALIDATION.md).
