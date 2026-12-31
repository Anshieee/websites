# After Hours: Raincheck · Ground-reflection stability

A source-only recovery recipe for the two hosted revisions. No textures, music, models, full game, or private access keys are included. The previous builds remain unchanged.

The patch addresses a specific kind of skipping. Eco and intermediate Auto settings may refresh the planar floor mirror only on every third moving frame. Previously, the next camera frame read that old picture at the new camera's screen coordinates, making reflections move across the floor when they should stay anchored. This revision saves the mirror's exact view/projection matrix when the picture is updated and uses it to project floor points into that picture. It fades screen-edge regions where the old picture has no coverage. It does not add another reflection pass, texture lookup, or world asset, and does not change movement, floor/can collisions, the loader, or settings behavior. It covers the wood floor and wet street ground, not vertical glass or High Tide water.

The old update budget remains intentional. Genuinely moving things in reflections still advance at the rate of the mirror, and extreme turns can reveal the edge fade; this fix is not a claim of greater game FPS or fully real-time reflections on every device.

## Reproduce

Requires Python 3.10+, Bash, and Node.js for syntax verification. Extract this private bundle. Use the exact original **After-Hours-Night-Mart-Threshold.html** (Library build `libfile_c074951d4de081919f46835d3f9f2c71`, version 1). The expected SHA-256 is `0b04d207387b41f9e322e28066dc44ac8a3de662fe67b4152dd297ee48a539c7`.

```sh
bash production-qa/rebuild-raincheck-floor-release.sh /path/to/After-Hours-Night-Mart-Threshold.html /path/to/new-dist
```

The recipe checks the standalone hash, reconstructs and verifies the exact former hosted r3 file set, then creates a new hosted package without modifying the other builds. The index SHA-256 of the final package is `926ea1a560de72841d3982339cbaea9933e657a10b31ecd34c74b4450b694876`. Its runtime SHA-256 is `1b0b8f4fe52dcacea1b0f1783113e65959cebd70c37b301aaf89b2e6f7d07d8d`. All five asset packages, CSS, and error handler are identical to the prior hosted build. The loader changes only the cache-revised runtime filename; index changes only the loader filename.

Serve the generated directory with a static HTTP server and open the root, for example `python3 -m http.server 8000 --bind 127.0.0.1 --directory /path/to/new-dist`. Use a browser with WebGL 2. The release directory is not a standalone single HTML file. This recipe never publishes or changes link sharing.

## Verification

- Independently rebuilt from original standalone; all 10 generated files compared byte-for-byte to the staged candidate.
- Quantitative model sampled 73,261 shared-coverage points at 1440×810; the old cache modeled a median 6.39-pixel and P90 12.70-pixel alignment error between refreshes. Reprojecting to the original cached camera removes that modeled alignment component. This is not a live FPS measurement.
- Browser QA uses the exact generated file hashes, a served URL and a real Chromium WebGL 2 renderer. The test records actual matrix uploads and drives existing game controls; it does not modify deployed engine bytes. Pacing browser time controls software-renderer resource use, not a benchmark of physical frame rate.
- Exact hosted package passed Chromium with WebGL 2 software rendering, strict same-origin script policy, loading/menu gate, grouped Settings, Play, actual floor selection and Night Mart, real keyboard walking and mouse drag, an injected native pointer-capture exception, and Pause/Resume. No JS or WebGL errors. Nine paced movement steps generated three changed floor mirror matrices; this matches Eco's existing update budget.
- To repeat the optional local browser check, use the supplied `host-reflection-smoke.mjs` in the original test environment, or point its Playwright import and executable path at your local Chromium/Playwright. The projection model `check_projection.py` needs Python and NumPy.
