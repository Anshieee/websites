# Refold Studio — original website source

Refold is a waste-to-product folding workshop with cut patterns, folded 3D forms, production and print/fabrication previews. This edition has a distinct original source tree from [Five Workshops](../five-workshops/HANDOFF.md).

## Run locally

From this directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/ in a modern browser. The original built dist/index.html is included, so no dependency install or backend is required to serve the snapshot.

For edits, use Node.js and Python 3. The original package pins esbuild 0.28.2 and jsdom 25.0.1; there was no package lock. Run npm install, npm test, and npm run build. Deploy only dist/ to an independently configured static host. No new deployment or live-browser/test run was made for this archive.

## Origin and hosting

- Recorded original link: https://refold-studio-gv26.ansh-chauhan-6902.chatgpt.site
- Host: ChatGPT Sites / Cloudflare; v8, public, per December 24 source handoff.
- Original Site source commit: e56c6baa111c47df247770519f52f27c387b6fff.
- Source archive on owner-controlled private GitHub repo, branch workspace-export/refold: https://github.com/Anshieee/kelp-packets/blob/workspace-export/refold/workspace-export/refold/studio-source.tar.gz
- Original archive SHA-256: e919a2040c829dcd58d01f110b97c9a28e4b878b73675c240ae2f7847f885098
- Original Git blob SHA-1: b29bb9d4d6f553f3d7d65b386a22e06ad60dc8cf

The separately recorded public Render mirror is https://refold.onrender.com (Render static service, auto-deploy off). Prior source handoff reported its Studio v8 built HTML SHA-256 as 7efd7fff2f5163f789acc035c815e35dff63a10003e564e8c9410dd5779bfd49. No current browser availability check was performed.

## Integrity and exclusions

The exact original tarball was fetched via the authorized GitHub connection and verified against the recorded SHA-256. The 124 tracked files were inspected for unsafe paths and special file types. This directory holds 123 byte-for-byte original source files; the sole omitted file is .openai/hosting.json (original deployment identity). Credentials, Git history, live session data, browser-local projects and node_modules are not included. No unrelated Kelp code or patches were copied. Original dependency/font license notices remain included.

See SOURCE-MANIFEST.json and SHA256SUMS. Run sha256sum -c SHA256SUMS to check all retained source bytes. This is the original static site snapshot, not a reconstruction from the rendered page and not proof of a newly driven browser run.
