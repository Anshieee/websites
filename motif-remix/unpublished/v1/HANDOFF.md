# Motif Remix

An interactive design mixer for six websites with fifteen distinct pair compositions.

- Website: https://motif-remix.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **custom**.
- Site created: 2026-12-19; last updated: 2026-12-19 (UTC).
- Saved version: v1; source commit: `54e41dd57cbc4506f5ca2b5e3a1e74390e3d8234`.

Unpublished **v1** saved source: no deployment was recorded for this revision. Do not treat the live link as a preview of v1; it opens the current v2 under its existing custom access. v1 retains the earlier Motif Compose-style layout.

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
