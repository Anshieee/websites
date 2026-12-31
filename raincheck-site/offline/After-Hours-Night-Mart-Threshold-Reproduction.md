# After Hours: Night Mart Threshold

Private cumulative offline playtest. It does not replace Last Train.

## What changed

- Warm light outlines the pavers under the existing Night Mart awning. The exposed curb stays cooler and reflects more light. The walkway, storefront barrier and bell remain where they were.
- A folded damp umbrella sits between the vending machines, outside the walkable area. Turn on **Sound** and approach the awning to hear the street rain and gutter wash fall back; the open curb stays as before.
- The red machine rolls its can past the curb lip instead of into it. Once the can settles, look at it and press **E**. Collecting it from the payment panel still works. A camera preview does not collect it.

Open the HTML directly in a WebGL 2 browser. Use **M** to choose Night Mart. The storefront is a walk-up bell, not an enterable door.

## Rebuild the exact playable file

Use Python 3.9+ and the exact prior `After-Hours-Last-Train.html` alongside the private source recipe:

```sh
python3 After-Hours-Night-Mart-Threshold-Source.py After-Hours-Last-Train.html After-Hours-Night-Mart-Threshold.html
```

No downloads or dependencies are needed to rebuild. Choose a new output filename if it already exists; the guarded recipe refuses to overwrite files or use the wrong base.

- Base SHA-256: `35f1fed493e7e5f69c07afc7eb6b2900bdba147263e2f3d9d49a6618d4c78e49`
- Output SHA-256: `0b04d207387b41f9e322e28066dc44ac8a3de662fe67b4152dd297ee48a539c7`
- Output size: 42,793,380 bytes

## Verification

The corrected source recipe rebuilt the released bytes exactly. The guard rejected a mismatched base. Last Train’s original hash, baked scene assets, and all three collision maps are unchanged.

Chromium’s local-file test entered Night Mart, rendered without WebGL errors or web requests, and left the camera view while staying on that floor. The corrected release differs from the browser-tested freeze only in the pavement shader, which also passed standalone OpenGL ES 3.0 compilation. A browser-input test verified the walk-up bell, existing storefront barrier, purchase delay and duplicate-key lock, camera preview exclusion, direct can pickup and both existing Journal entries. An independent geometry check found no blocked lines of sight among 279 permitted pickup poses. Night Mart’s reachable awning sound-gain curve was tested separately.

Firefox and frame rate on the user's hardware were not measured. This milestone stays private. The existing public rain prototype draft was not changed.

