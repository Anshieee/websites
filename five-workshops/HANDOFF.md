# Five Workshops — original website source

Refold is a waste-to-product folding workshop with cut patterns, folded 3D forms, production and print/fabrication previews. This edition has a distinct original source tree from [Refold Studio](../refold-studio/HANDOFF.md).

## Run locally

From this directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/ in a modern browser. The original built dist/index.html is included, so no dependency install or backend is required to serve the snapshot.

For edits, use Node.js and Python 3. The original package pins esbuild 0.28.2 and jsdom 25.0.1; there was no package lock. Run npm install, npm test, and npm run build. Deploy only dist/ to an independently configured static host. No new deployment or live-browser/test run was made for this archive.

## Origin and hosting

- Recorded original link: https://refold-five-gv26.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites / Cloudflare; v2, custom access (not public), per December 24 source handoff.
- Original Site source commit: 050d24dcaa35cfa22f674a5ab007c5431eedd4ba.
- Source archive on owner-controlled private GitHub repo, branch workspace-export/refold: https://github.com/Anshieee/kelp-packets/blob/workspace-export/refold/workspace-export/refold/five-workshops-source.tar.gz
- Original archive SHA-256: 92c75671c69e71d3ec1bdcc57e05413434434101fbca869fe60a456a38bc9c99
- Original Git blob SHA-1: 940fbc113cbb76cc278c8a2e3f86515b914ccd19

## Integrity and exclusions

The exact original tarball was fetched via the authorized GitHub connection and verified against the recorded SHA-256. The 118 tracked files were inspected for unsafe paths and special file types. This directory holds 117 byte-for-byte original source files; the sole omitted file is .openai/hosting.json (original deployment identity). Credentials, Git history, live session data, browser-local projects and node_modules are not included. No unrelated Kelp code or patches were copied. Original dependency/font license notices remain included.

See SOURCE-MANIFEST.json and SHA256SUMS. Run sha256sum -c SHA256SUMS to check all retained source bytes. This is the original static site snapshot, not a reconstruction from the rendered page and not proof of a newly driven browser run.
