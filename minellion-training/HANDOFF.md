# Minellion Training

A Minecraft trivia flashcard trainer with Day 1 answers and their original block scores.

- Website: https://minellion-training.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **public**.
- Site created: 2026-12-02; last updated: 2026-12-04 (UTC).
- Saved version: v6; source commit: `460574014f4324f7249cab6bd3dc70dba573a7f1`.

Browser-based Minecraft prompt/score practice and sound assets. No browser progress or player data were exported.

## Restore the source

The byte-for-byte source snapshot is packaged as `source.zip`. From this handoff directory, run `sha256sum -c SOURCE-ZIP-SHA256.txt`, then `unzip source.zip`, and then `sha256sum -c SOURCE-SHA256.txt`. The archive preserves executable flags. All of these checks and a clean extraction were verified.

## Run locally

No install or compilation is needed for the bundled site. From this project's `source/` directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/. Checked with a local loopback server: the root returned HTTP 200 with the exact archived index.html bytes. This verifies serving the entry point, not every browser interaction. Third-party links may still need network access. No live state, previously saved browser data, or any data stored by the hosted service is included.

## Snapshot integrity and omissions

37 original tracked files, byte-for-byte at the listed source revision, with executable flags preserved. To verify from this handoff's directory: `sha256sum -c SOURCE-SHA256.txt`. Snapshot listing SHA-256: `23348649858afd7fcf27a990e3114ab86a9072fce99111f3b7b5342c90767ace`. The live deployment binding (.openai/hosting.json) and git history/config are not included; runtime storage, environment variables, credentials, and sessions were not exported. Third-party asset and dependency licenses remain in source. No external assets were fetched beyond the original Site repository.
