# Motif Remix

An interactive design mixer for six websites with fifteen distinct pair compositions.

- Website: https://motif-remix.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **custom**.
- Site created: 2026-12-19; last updated: 2026-12-19 (UTC).
- Saved version: v2; source commit: `d3640a917edaa56f0c5ccd96ec159bbff22d8801`.

The live v2 remix has six source designs and fifteen pair treatments. Its earlier private draft has its own handoff below. No account access has been broadened.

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

308 original tracked files, byte-for-byte at the listed source revision, with executable flags preserved. To verify from this handoff's directory: `sha256sum -c SOURCE-SHA256.txt`. Snapshot listing SHA-256: `13711dcc43fef8a70f7e34c7ea4aeb457857ada75110e4c2f4d07e72866d2520`. The live deployment binding (.openai/hosting.json) and git history/config are not included; runtime storage, environment variables, credentials, and sessions were not exported. Third-party asset and dependency licenses remain in source. No external assets were fetched beyond the original Site repository.
