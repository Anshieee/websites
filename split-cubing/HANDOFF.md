# split. — Cubing analytics

Import speedcubing times, track personal bests and rolling averages, compare sessions, and time your next solve.

- Website: https://split-cubing.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **public**.
- Site created: 2026-12-18; last updated: 2026-12-18 (UTC).
- Saved version: v4; source commit: `c120e8f2a9df877506744aca74c424bdeb1b2849`.

Import solve times in the browser, inspect session statistics, and time new solves. No personal solves or browser storage were imported.

## Restore the source

The byte-for-byte source snapshot is packaged as `source.zip`. From this handoff directory, run `sha256sum -c SOURCE-ZIP-SHA256.txt`, then `unzip source.zip`, and then `sha256sum -c SOURCE-SHA256.txt`. The archive preserves executable flags. All of these checks and a clean extraction were verified.

## Run locally

No install or compilation is needed for the bundled site. From this project's `source/` directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/. Checked with a local loopback server: the root returned HTTP 200 with the exact archived index.html bytes. This verifies serving the entry point, not every browser interaction. Third-party links may still need network access. No live state, previously saved browser data, or any data stored by the hosted service is included.

## Snapshot integrity and omissions

7 original tracked files, byte-for-byte at the listed source revision, with executable flags preserved. To verify from this handoff's directory: `sha256sum -c SOURCE-SHA256.txt`. Snapshot listing SHA-256: `603fb29f2bd9cd0b9eda1f7baa64170038e9ffee9bc2d9f3c9ca4dd3a56ca03d`. The live deployment binding (.openai/hosting.json) and git history/config are not included; runtime storage, environment variables, credentials, and sessions were not exported. Third-party asset and dependency licenses remain in source. No external assets were fetched beyond the original Site repository.
