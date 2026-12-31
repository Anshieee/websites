# Motif Remix

The deployed entry point is `dist/index.html`. The previous Compose studio is available at `dist/compose.html`. The remix uses the six references and artwork captures from Motif, the original pilot ideas, stories and sound stems. At 0 and 100 the viewport displays the complete archived capture for that source. The archive contains stills of the sites. Between them the browser draws and typesets a new interactive project.

## Add a source

1. Keep the original archive number as a stable integer. Add its profile in `dist/engine.mjs` and its catalogue record with id `r<number>` in `dist/remix/library.mjs`. Add a thumbnail in `dist/ref/<number>.jpg` and a complete capture in `dist/vision/evidence/<number>.jpg`.
2. In `dist/remix/score.mjs` add a personality tuple specifying type width, size multiplier, tracking in em, line indentation, tempo, navigation and motion. Reuse existing modes or implement new ones in resolve, phase, view and site.css. Give each source a recognizable method for browsing entries.
3. Add one treatment with each previous source. The gallery, source selectors and share links use these records. The gallery renders 15 compositions per page. Six designs have 15 pairs and 30 source orders. At 48 designs, 1,128 pairs cover 2,256 orders. Reversal uses the same path in reverse, preserving the blend and its state.

## Design a pair

Key the treatment by the two numbers in ascending order, joined by a hyphen. Values in order are the title, renderer key, imprint, gesture prompt, space-separated layout anchors, two display faces, three paper colours, ink, description and a pipe-separated list of entry names. Omit that last field only for an existing pilot with entries in `dist/remix/archive.mjs`. Use trusted local text for catalogue and template fields.

Start with one action that makes sense in both designs. Pocket Press lets a reader turn a console crank to advance through a printed story. Decide what moves first and how much room the dominant navigation needs. Author the anchor path in the direction of ascending source IDs. Each anchor records the title box from its top left, the artwork box from its centre, and title indentation, line arrangement and alignment. Positions and dimensions are percentages inside the area left after navigation. Resolve adjusts geometry for the portrait frame. Every intermediate value also carries motion weights, tempo, type metrics and index strength.

Add the illustration to `renderers` in `dist/remix/art.mjs`. Use the active entry and weighted phase to change its geometry. The silk renderer demonstrates a separate canvas worker with a synchronous fallback. Register special interactions in `main.mjs` and their controls in `view.mjs`. Keep the title as live HTML at its actual size. Restrict any image replacement to the opt-in Artwork control. Preserve local files on-device and exclude them from shared URLs.

## Typography

The five display fonts Loom, Weft, Folio, Grotesk and Poster supply a continuous wdth axis from 70 to 124. OFL notices are in `dist/type`. To regenerate Latin display subsets, install fontTools, then run `python framework/variable-type.py /absolute/path/DM-Sans-Regular.ttf /absolute/path/DM-Sans-Bold.ttf` from the repository root. The three serif inputs are included.

## Review

Run `node test.mjs` and `node framework/check-remix.mjs`. The latter checks all 101 integer positions per order in landscape and portrait, endpoint identity, layout continuity, colour contrast, distinct midpoint compositions, drawing coordinates and gesture response.

For browser inspection only, copy `framework/remix-review.html` to `dist/review.html` and `framework/width-check.html` to `dist/width-check.html`. Preview the static directory. Open `review.html?group=0&stops=20,50,80` for landscape groups 0 through 4. Use `review.html?phone&group=0&stops=50` for portrait groups 0 through 2. Remove both temporary pages from dist before publishing.

The first set received visual checks at 20, 35, 50, 65 and 80 percent, plus portrait midpoints and each original endpoint. Changes included reserving room for the receipt in Formant, moving the Fault Line mesh clear of its heading, and giving shelf, key and index controls dedicated space. Test swapping the source order, reading a page, visiting an endpoint and returning, switching tracks, pausing motion, enabling optional artwork, and exporting both formats.
