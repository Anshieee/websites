# Motif Compose

A six-source interactive design study for Motif.

- Website: https://motif-compose.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **public**.
- Site created: 2026-12-15; last updated: 2026-12-16 (UTC).
- Saved version: v15; source commit: `a598db8c3891c34de5c2c2199b490a17c2ae183d`.

Six sources with pair-specific blending, navigation, motion and geometry. The source includes the framework and test.mjs.

## Restore the source

The source snapshot is packaged as independent ZIP parts containing distinct sets of complete, unmodified source files. Keep all parts in this handoff directory. Verify and extract them here:

```sh
sha256sum -c SOURCE-PARTS-SHA256.txt
for f in source-part-*.zip; do unzip "$f"; done
sha256sum -c SOURCE-SHA256.txt
```

All paths, extracted hashes and executable flags were verified against the complete snapshot.

## Run locally

No install or compilation is needed for the bundled site. From this project's `source/` directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/. Checked with a local loopback server: the root returned HTTP 200 with the exact archived index.html bytes. This verifies serving the entry point, not every browser interaction. Third-party links may still need network access. No live state, previously saved browser data, or any data stored by the hosted service is included.

## Snapshot integrity and omissions

286 original tracked files, byte-for-byte at the listed source revision, with executable flags preserved. To verify from this handoff's directory: `sha256sum -c SOURCE-SHA256.txt`. Snapshot listing SHA-256: `9864af6469f03aca6950574a3b38b3ea436050359f448ee1a2bdb355990eca62`. The live deployment binding (.openai/hosting.json) and git history/config are not included; runtime storage, environment variables, credentials, and sessions were not exported. Third-party asset and dependency licenses remain in source. No external assets were fetched beyond the original Site repository.
