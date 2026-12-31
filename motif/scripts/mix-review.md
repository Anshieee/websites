# Motif Mix visual review

The 48 original references make 2,256 ordered pairs. Each cell in `app/pairs.ts` chooses a primary composition, a way of browsing the work and a second composition. The opposite ordering also contributes to the drawing and ending. `app/direction.ts` sets the geometry and reading order. `app/folio.tsx` and `app/relief.tsx` render the page and illustrations.

## Version 12 formation and type checks

The default 50/50 archive was measured in Chromium with each font loaded at desktop and 390px phone width. Across 2,256 ordered pairs at each width, the automated scan flagged zero word collisions and zero edge overflows. It estimates ink bounds from the SVG transform, text width and canvas ascent and descent. The tolerance is one screen pixel in the scaled preview. It cannot judge contrast against the artwork or the aesthetic quality of each mix.

For a repeat scan, temporarily re-export the default from `../../scripts/mix-type-audit` in `app/audit/page.tsx`. Wait for 2,256, then click Phone and wait for 2,256 again. Remove the route before packaging.

Visual samples included Cut Paper, Still Hours, Pocket Arcade, Quiet Places, Echo Club, Next Chapter and Fluid Matter. The revised type uses optical metrics and preserves the proportions of the selected face. Tests in the editor covered both endpoints, returning from a source preview, the type samples, the SVG download and exporting a custom drawing at 100%.

The offline suite checks 99 intermediate positions per pair, compares the endpoint design with the adjacent 1% step in both directions and checks a three-source brief with pinned typography and a generated curve. Reference previews remain accessible from the source thumbnails.

## Version 11 visual coverage

I viewed 24 desktop sheets of the live preview at 50/50 with sample copy, generated artwork and motion paused. A sheet contains 12 rows of first sources and up to eight partners per row, excluding self-pairs. Each cell shows a 116px wide opening and a smaller view of the subsequent sections. This scale allows comparison of composition and page rhythm. Fine type, interactions and phone layouts were checked on selected examples.

| Sheets | First sources | Partners | Pairs reviewed |
| --- | --- | --- | ---: |
| 1–6 | r1–r12 | r1–r48 | 564 |
| 7–12 | r13–r24 | r1–r48 | 564 |
| 13–18 | r25–r36 | r1–r48 | 564 |
| 19–24 | r37–r48 | r1–r48 | 564 |

## Revisions

- Reworked repeated combinations of scene and work browser. Each ordered pair now has distinct geometry and reading sequence when those properties are evaluated together at equal balance. The compositions, interactions and illustrations are shared building blocks.
- Strengthened faint outlines, limited the prominence of the watch dial in other briefs, changed the type proof to an ampersand, differentiated the Igloo and Garcy copy and reduced rotation on the tour posters. Revised the Playdate pairings with editorial type and architecture.
- Inspected larger examples including 1–8, 2–37, 12–21, 21–45, 17–13 and 17–33. Adjusted tight text on 2–31, 2–37 and 21–45. The SVG bounding box on 12–21 still triggers an edge warning but the visible Echo Club lettering fits when enlarged. Rechecked affected groups and a final sheet of 16 examples.
- In the editor, compared Zeitler Design and Lusion at 80/20, 50/50 and 20/80. Checked changing order, trying another pair, Remix, manual positioning, expanding a spine, studio navigation and the design.md instructions. Also checked the three-source watch, print and resort example. Fixed a wrapped Games button in the phone layout.

## Repeat locally

Run `node scripts/test-mix.cjs` and `node_modules/.bin/tsc --noEmit`. The offline tests include 99 intermediate positions per pair (223,344 direction calculations), equal-weight uniqueness checks, representative full design calculations and endpoint checks. These tests do not assess visual quality.

For a visual pass, temporarily create `app/proofs/page.tsx` containing `export { default } from '../../scripts/mix-proofs'`. Open /proofs in development. Review S1 through S24 after the font and count checks complete. Click a cell to enlarge, switch between Desktop and Phone and return via Sheet. Remove the temporary route before release.
