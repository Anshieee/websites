# Motif — Web design library

A visual library of websites, techniques and ideas for new projects.

- Website: https://motif.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites on Cloudflare. Effective access: **public**.
- Site created: 2026-12-12; last updated: 2026-12-17 (UTC).
- Saved version: v17; source commit: `a6dc1962448e7ab2a616c9fda135ca935f7bac9c`.

Design archive built with Vinext, Vite, React and a Cloudflare Worker. The Worker declares an R2 binding named `BUCKET`. Live R2 values, visitors and user uploads are not source and were not accessed.

## Restore the source

The source snapshot is packaged as independent ZIP parts containing distinct sets of complete, unmodified source files. Keep all parts in this handoff directory. Verify and extract them here:

```sh
sha256sum -c SOURCE-PARTS-SHA256.txt
for f in source-part-*.zip; do unzip "$f"; done
sha256sum -c SOURCE-SHA256.txt
```

All paths, extracted hashes and executable flags were verified against the complete snapshot.

## Run locally

From `source/`, use Node.js ≥22.13 and npm:

```sh
npm run install:ci
npm run dev
```

Open the local URL Vite prints. For a **local-only** production build, first supply a placeholder manifest for the build plugin (the real deployment identity was omitted):

```sh
mkdir -p .openai
printf '%s\n' '{"r2":"BUCKET"}' > .openai/hosting.json
npm run build
npm start
```

The local Worker uses Wrangler’s local storage, not live Cloudflare data. The tracked README, scripts and Vite config were inspected. Dependencies were not installed and no Worker build, remote access or local runtime test is claimed.

## Snapshot integrity and omissions

621 original tracked files, byte-for-byte at the listed source revision, with executable flags preserved. To verify from this handoff's directory: `sha256sum -c SOURCE-SHA256.txt`. Snapshot listing SHA-256: `14fb8add696ddb6cf15fd7fbd49cbe0bdaf1f1787a795db87e5d12c0ee7627ad`. The live deployment binding (.openai/hosting.json) and git history/config are not included; runtime storage, environment variables, credentials, and sessions were not exported. Third-party asset and dependency licenses remain in source. No external assets were fetched beyond the original Site repository.
