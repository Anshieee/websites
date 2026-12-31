# Phase 2 · directing a pair

Bias is available at `/vision/mix?pair=zeitler-grids`. Use the edition selector or add `&edition=pattern` for the alternate. The default bookstore, Formant and the new work are linked from both source buttons. Only reviewed local modules and assets run for a visitor.

For Bias, the authoring model in the development session viewed four Zeitler and two Grids stills, proposed four possible interactions, scored them, then supplied the eighteen individual pose responses and browser implementation. The same session reviewed actual browser renders. See `framework/reviews/zeitler-grids.json` for the shortlist, rejected drafts, revision notes and final per-view findings. The ranking is an editorial judgment by that model. The six fashion photographs are from one newly generated sheet, cropped into WebP for the site. Garment schematics are original illustrative drawings, unsuitable as sewing instructions. The source frames provide no measured motion. Endpoints fit the original captures inside the stage.

Pattern uses six pose-specific tracings in the same 442 × 578 space as the portraits. Dark contours follow visible edges. Lighter strokes describe overlapping folds, and dashed strokes show the direction of the drape. If you replace a portrait, redraw its paths. To test, copy `framework/plate-proof.html` to `dist/details.html` locally. View `/details.html?full`, `/details.html?photo` and `/details.html?step=2`. Compare all six silhouettes with their source plates and inspect the ring edges. The title reports 216 checks covering both sides at nine steps in two formats. Remove the local review pages before release.

## Authoring loop

From the project root, use a fresh job directory for a new brief.

```sh
node framework/director.mjs .motif/new zeitler grids "Give visitors a way to inspect six garments."
node framework/director.mjs .motif/new
```

The first command creates the job. The second resumes after each response. Read `request.json` in that directory and supply JSON in the file it names. Show only the indicated source frames for each isolated study. Uploaded evidence is identified by source and view in `dist/vision/sources.json`. The two individual studies inform three to five proposed mechanisms. A separate scoring pass grades each from one to five on five criteria. Highest total wins with source fidelity breaking ties. The top two advance. Each edition gets nine separate prompts, starting at the middle and working outward. The last response supplies code and CSS, which a session author can also write directly to the candidate. Review and stage the exact hash as described below.

To use a configured image-capable model for pending responses, append `--generate` to either director command. There are 23 model responses on a full two-edition run before critique. A fresh job is required when changing models, concepts or inputs. The optional provider receives project materials including screenshots and, for repairs, source code. Use an approved endpoint. The external adapter is tested using simulated responses.

## Render, critique and regenerate

1. Copy `framework/review-sheet.html` to `dist/check.html` for local testing. Open `/check.html?pair=zeitler-grids&edition=pleat` in the local preview with the appropriate IDs. Make three sheets per edition per viewport. Use no direction for stills and append `&dir=forward` or `&dir=back` for adjacent frames. Repeat with `&phone`. Check the ready title. Use `&time=250` to vary the sample time in milliseconds. The sheet steps the actual sliders and samples CSS timelines and the first animation callback. It assumes a time-based frame renderer. Use additional live testing for gestures, interrupted playback or continuous physics. The optional `&looks` cycle is specific to Bias.
2. Run `node framework/critique.mjs .motif/new`. A session model can inspect the sheets in the preview and write the review to the requested file. For provider mode, save all twelve PNG sheets under the build hash using the paths in `request.json`, then run the same command with `--generate`. Every report is bound to that candidate hash. The tool never executes model code.
3. If any step fails, rerun critique for a targeted repair request, respond and rerun, or use provider mode for both responses. It validates the changed code in a temporary directory. Inspect the resulting candidate and stage it again. Rerender before reviewing the new hash. A rejection can stop early. Acceptance needs eleven stills and twenty directed edge observations for each viewport of each edition.
4. Remove `dist/check.html`. Pass the job's `receipt.json` as the last argument after the notes in the approval command below. Run `node framework/pair.mjs check` to detect obsolete builds, missing views or changed evidence. Run `node framework/director-test.mjs` for a simulated model run and revision. Reviewers still decide on quality and inspect each module before it enters the preview.

---


# Interactive pairs

The current Mix entry is `/vision/mix`. Choose either source name for the other pairs and editions. The original bookstore uses its own compiler. Formant uses the interactive pair compiler and is available at `/vision/mix?pair=formant`. Its alternate uses `&edition=vinyl`. The optional `mix` query parameter sets the second percentage, rounded to tens.

## Build another pair offline

Use Node 22 or later. Register the two IDs and evidence in `dist/vision/sources.json` and `dist/vision/evidence`. Order matters. Include named motion samples if available. The first frame for each source is the endpoint. Supply a 1200 × 630 archive cover. Portrait currently fits the desktop frame with margins.

For an interactive authoring session run this command from the checkout.

```sh
node framework/pair.mjs prepare lusion silencio "Let visitors play, arrange and explore three original tracks on a modular sound system." .motif/session
```

Review the image paths and prompt in `.motif/session/request.json`. Save each JSON response to the indicated file and rerun the command. One direction pass records the ten source observations and an arc for each edition. An independent pass resolves each interior landing from the middle out with adjacent designs in context. The final response supplies an ES module and scoped CSS. A session can instead write those files directly to the candidate directory. The module receives a shared stage and retains the selection across ratio changes. It can use new interaction mechanics and local rendering. Keep track artwork, custom assets and source code together for review.

To run the process unattended, substitute `generate` for `prepare` with the model environment described below. Two editions use 20 requests on an empty job. The model receives all source frames in every call. Only use a provider approved for these captures. Failed runs can resume from the same directory. Remove a malformed answer before retrying. Start in a fresh directory after changing a brief, source, prompt, provider, implementation or edition arc. Omitting the directory uses a content-addressed job. The compiler reuses existing responses, including edited ones. It checks required fields and syntax. It cannot judge whether a proposed scene looks good.

## Review and release

1. Read the entire candidate, including all code, CSS and referenced assets. It will run with the site's privileges if installed. Reject untrusted or unclear behaviour. The compiler never imports candidate modules. Hashing detects changes and provides no safety guarantee.
2. Run `node framework/pair.mjs inspect .motif/session/candidate` and retain the printed SHA-256 for the code just reviewed. Run `node framework/pair.mjs stage your-pair .motif/session/candidate HASH` to copy that reviewed candidate into the local preview. Only use a new slug or the slug for an intended update. Staging writes tracked site files. It does not deploy.
3. Review `/vision/mix?pair=your-pair` at phone and desktop widths. Look at all 11 states for every edition, then move both directions. Check interrupted moves, keyboard operation, endpoints, saved selection and exports. Make any corrections in the session and repeat the previous step.
4. Run `node framework/pair.mjs approve your-pair HASH "Review findings and limitations"` after visual review. Run `node framework/pair.mjs check` before publication. It rejects changed evidence, assets, plans, modules and stale registry entries. Run `node framework/pair-test.mjs` to test a simulated external model run, cache invalidation, the interactive export format and the sound assets.

Formant used in-session visual analysis of five archive stills, two proposed editions, 18 separate interior designs and custom code. No source motion recordings or external model calls were used. To reproduce the parts, create `.motif/render` and run `blender -b -t 6 -P framework/formant/model.py` with Blender 4.3, Cycles and Liberation Sans. Encode the resulting transparent square renders in WebP at quality 94. Keep the 3.4-unit orthographic frame intact. The browser composes and animates the ten rendered layers, and plays a locally hosted, four-part arrangement. The music production workflow is in `framework/formant/music/README.md`.

---

# Motif • vision authoring kit

The authoring process uses a vision model. Playback only needs an accepted JSON scene. This is an experimental scaffold for two or three sites, with 18 hand-authored examples and no deployed model or automatic spending.

## Try it

Run commands from the project root, the directory containing framework and dist. Use Node 22 or newer. These commands need no keys or third-party dependencies.

```sh
node --test framework/test.mjs
node framework/cli.mjs press play --inspect
node framework/cli.mjs press play watch --inspect
```

[Open the studio](https://motif-compose.ansh-chauhan-6902.chatgpt.site/vision/). Select **All studies**, drag the artwork, adjust the sources, then open a selection. The arrow keys work when the artwork has focus. Download a recipe to edit the scene, or design.md for the scene, decisions, current weights and selected state. Importing a recipe reads the file locally. The browser stores weights and selection per study on that device.

The six benchmark IDs are press, play, zeitler, lusion, grids and silencio. The extra watch reference supports two more pairs and a three-source mechanical press. All studies are illustrative interactions. They do not reproduce full source websites. The archive provides stills, so motion is a proposal. For a new site add a unique lowercase slug and named frames in dist/vision/sources.json, then put the referenced JPEG, PNG or WebP files in dist/vision/evidence. Include clear desktop and phone views, scroll positions and before/after frames of important interactions with meaningful view labels. Keep each frame below 5 MB and choose captures you can share with the configured provider.

## Generate with a model

Install the optional authoring dependencies in your local project and set MOTIF_VLM_URL to the complete HTTPS or localhost chat completions endpoint, MOTIF_VLM_MODEL to your vision model name and MOTIF_VLM_KEY if your endpoint requires a bearer token. Use environment variables in the authoring process only. The endpoint must accept multiple image_url data URLs and return JSON text in choices[0].message.content. Provider image limits, context and output budgets matter. No provider is bundled.

```sh
npm install --no-save playwright sharp
npx playwright install chromium
node framework/cli.mjs press play
node framework/cli.mjs play press watch
node framework/cli.mjs play press
```

The first run sends the source frames and requests three alternatives. Before Chromium review the CLI uses Sharp to check how much of each layout moves. A rejected candidate can be revised on the second pass. The visual reviewer receives the references, up to two previous winning previews, earlier sibling previews and eight views of the candidate. An accepted result must score at least 75. One revision round is available if none qualify. Expect up to eight requests per fresh set. Usage can incur provider charges. Failures do not silently select a sample.

Each successful run writes a portable .recipe.json file. Open it with **Import recipe** in the studio. A matching cache hit works offline without model settings. Pass --new to request fresh candidates. Successful revisions are retained under .motif alongside the current winner, source hashes, preview, accepted alternatives and review notes. Keep that directory private. --install intentionally replaces the local gallery entry with the winner. It does not deploy. The sample generator overwrites the local study index, so use it only to reset the examples.

## Implementation

- framework/pipeline.mjs handles evidence, model transport, critique, structural fingerprints and atomic file replacement. Cache identity includes sorted source IDs, capture hashes, metadata, schema and prompt revision. Model changes require --new. Adding a site always uses the full original evidence set.
- framework/cli.mjs renders the candidates on the minimal proof.html surface. The screenshot adapter is optional for playback and required for fresh generation.
- dist/vision/core.mjs validates and evaluates a bounded tree of groups, paths, type, rectangles and ellipses. Numeric expressions can use weights, selected index, signed distance from selection, pointer, viewport class and opening progress. The grammar is specified in the model prompt. Never execute generated code.
- framework/studies.mjs builds the 18 reference compositions. framework/test.mjs runs geometry, transport and storage tests with simulated model responses. Real model quality and provider compatibility remain unverified.

The runtime currently supports horizontal, vertical and rotary gestures with one secondary state. More complex physics and multipage navigation need additional primitives. A different structural hash cannot guarantee a genuinely new idea. Review outcomes visually before promoting them. Concurrent writers are not coordinated across processes. A production service would need a job queue, access controls and budgets for generation.

## Weight behaviour in version 0.2

A scene/2 recipe carries one palette and one motion profile per reference. The track operator takes a weight, a start value, a midpoint and an end value. It uses piecewise cubic interpolation, with a shared slope at the middle. For example, a rect width of `["track","w1",750,300,62]` shrinks a large surface to a thin spine. The same expression language drives position, radius, rotation, text size, visibility and the centre and radius of the crank. Three-way positions can use weighted sums of the three reference anchors. The solo and thumbnail buttons tween the mix. Direct dragging follows the input on each rendered frame.

A saved scene/1 can still be imported with its original motion. A new cache namespace keeps the new studies separate. Legacy scenes do not gain new poses automatically.

Run `node framework/visual-test.mjs` with Sharp installed to check the 18 reference studies. Each study is rendered in browse and open states. The check uses five weight settings per pair and three independent sweeps per trio. At 286 by 167 pixels it marks foreground where any RGB channel differs from the paper by more than 30. It divides the changed foreground area by the union of the two masks. The pass threshold is 10 percent per 25-point move and 30 percent between endpoints. This proxy is sensitive to contrast and visibility. It cannot tell whether type looks good or an idea is original. The authoring CLI applies the browse check before requesting critique. The reviewer receives both open and closed examples. When embedding generate() in a custom host, provide a measure adapter to enable this filter.

The local test suite also sweeps all 37 source sliders at 101 positions. It checks movement at the endpoints, the shape of interpolation curves and model retries. The benchmark studies are hand-authored. The vision service still needs a configured endpoint.

## Interactive vision run 01

The session adapter runs generate() with a file-backed ask() callback for the first six archive entries. Start with an empty directory and Sharp available to Node. Run `node framework/session.mjs ../session --inputs` to obtain evidence sheets and pair requests. The session model supplies observations.json and each reply.json in the notation documented below. Rerun after each set of responses. Each pending review writes a PNG contact sheet, a prompt and a tag. Return {score, accept, critique} in TAG.answer.json for the corresponding sheet. The same reviewer saw the sources and the rendered sheets in this experiment. It was an interactive exchange, with no API request and no independent judge.

Each source observation has observed, layout, form, colors (paper, ink, accent in six hex digits), font, motion (stride, settle), word, count. Each reply holds three arrays of title, concept, spatial layout, form, opening action and short display text. See notation.mjs for the shared vocabulary and the translation into the existing scene grammar. This is a constrained compiler, so expect recurring families of shapes. It does not generate website markup. The regular provider in pipeline.mjs still accepts full scenes directly.

Use a new session folder for changed observations, notation or scoring. The standard cache key tracks source frames and scene version, not compiler revisions. The experimental viewer at /vision/?run=01 uses its own exported recipes and leaves the authored library intact. To rebuild the published run from completed records, run `node framework/export-session.mjs ../session`. This validates each recipe, verifies its source hash and reviewed title, and sweeps every integer weight at two sizes in two states.

## Vision run 02 and free scenes

Run 01 mapped a single repeated object onto preset tracks and resized the horizontal and vertical axes separately. Run 02 retires that compiler for new pairs. The in-session model supplied complete vector layer trees based on the same six sets of archive frames. These are interactive artboards. The model responses were visually inspected and revised during development. No per-pair rendering functions or runtime inference are needed.

The shared renderer in dist/vision/free.mjs supports nested groups, independent positions and typography, uniform scale, cropping, paths and linear or radial fills. Read framework/free-grammar.mjs for the model contract. For a new pair the CLI requests three v3 candidates. Use --legacy for v2. Three-source recipes still use v2. The in-session run used one iteratively revised scene per pair, with its responses stored as arrays of title, concept, input, steps, gesture, detail, paper, ink, accent, source uses and layers. Run node framework/run02.mjs to expand them against the archive. An optional output directory enables contact sheets if Sharp and the fonts are installed. This command rebuilds the bundled study index.

Run node framework/test.mjs. New checks include duplicate primitive hierarchies regardless of colour or repeat count, geometry at every one-percent stop, forbidden scaling, asset references and both gesture states. With full-bleed art the CLI compares edges on the five actual renderings. These checks only detect mechanical problems. Evaluate the whole gallery together before accepting designs.

The public viewer defaults to Run 02. Use ?run=01 for the previous experiment and ?run=reference for the first studies. Each mode has separate local state. Show Run 01 toggles the old artwork for the same pair and mix.

## Five-position compositions

Open /vision/mix.html and select a pair. The six-source experiment has 15 unordered pairs. Use the thumbnails for exact poses or scrub the influence control. Playback pauses briefly at each composition. Design export includes the four scene trees, the current weight and the interaction state.

Run `node framework/score.mjs` after editing the visual proposals in dist/vision/run03, then `node framework/score-test.mjs`. Each source file describes a single endpoint. A pair file contains [title, fourth pose title, concept, three transition tuples, input, steps, gesture, detail, layers]. The compiler combines those inputs with the previous study and emits a validated score. The renderer has no pair switches. The proposals were made in session from the existing six-source material and reviewed as rendered frames. Adding a new source still requires source analysis and proposals for its pairs.

At positions 0 and 1 you see the shared interactive source interpretations. The previous experiment is at .25. At .5 and .75 one layer tree takes two poses via the centre and last values of its tracks. The other three intervals use animated vector apertures between scenes, with simultaneous camera travel. In addition to the v3 notation, c emits a parametric curve with 2–256 samples driven by t (0–1) and h (degrees). A repeated layer can set lift to true for selected-item foreground order. The shared runtime caps each scene at 16,000 curve samples.

## Bookstore pilot

The default /vision/mix page is a single-pair proof. The previous gallery remains at /vision/studies. The new pair uses custom HTML, CSS and a JavaScript print renderer. The two archived reference frames are stills and link to their source sites. Each of the nine interior positions per edition has an explicit design proposal. All titles and stories are fictional.

The visual model in the development session reviewed the archive, supplied the proposal and wrote this pair's renderer. This run used no external API or runtime inference. The existing generic vision provider has no automatic route for generating and reviewing bespoke JavaScript for other pairs.

To revise the proof, edit framework/press-proposal.mjs. Positions list binding x, binding y, uniform scale and degrees of rotation. Run `node framework/press-build.mjs` to validate and compile both tracks against the evidence fingerprint and `node framework/press-build.mjs --check` to detect drift. Run `node framework/press-test.mjs` to exercise every image sequence and export combination. Review both responsive layouts before release. The play query accepts the Playdate percentage and edition=flip opens the flipbook interpretation.
