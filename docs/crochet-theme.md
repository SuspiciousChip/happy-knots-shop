# Crochet theme

Extend the existing site with cotton texture, scalloped crochet edging and stitched seams. Preserve all existing palette tokens, product photographs, copy, prices and checkout behaviour. The shared `crochet-theme.css` loads after the incumbent styles on every page.

The material detail belongs to the shop's handmade products. Fine texture gives existing surfaces a cotton finish; dashed seams mark buttons, cards and forms. Scalloped edging joins the shared navigation to the content. Flower and yarn accents appear only on introductory surfaces. Text remains live HTML and controls keep native semantics. No new animations are introduced.

Visual direction: ENERGY 2 / RHYTHM 2 / MOTION 1 for the new styling. Existing approved Christmas animation is unchanged.

## Generated assets

Built-in image generation was used before styling. Project assets are WebP files in `frontend/static/assets/crochet/`; generated originals remain under the Codex generated-images directory.

- `cotton-texture.webp`: macro photograph of fine, tightly interlocking ivory cotton loops, evenly lit, repeatable square, no objects or text. Applied as a low-opacity multiply layer to preserve the original surface colours.
- `scalloped-trim-seamless.webp`: ivory cotton crochet shell edging, continuous band cropped through the left and right edges at the same stitch phase, transparent above and below. Regenerated to eliminate gaps in the original isolated strip; transparent padding cropped during WebP optimisation.
- `yarn-and-hook.webp`: green and ivory yarn balls, muted gold crochet hook and curling yarn; transparent decorative asset, not a shop product listing.
- `flower-applique.webp`: ivory crochet flower with muted gold center and two green leaves; transparent heading decoration.

## Validation

Use the local, read-only preview for shop, product, account, checkout, owner and policy pages. Product content in this preview comes from the repository's product drafts, not a production database. Check 390px and 1440px layouts, cart quantity controls, checkout payment choices and the Christmas saving. All existing automated tests must pass. No payment is submitted during visual validation.
