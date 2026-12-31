# After Hours: Raincheck — original hosted source and recovery code

This is the original saved hosted **WebGL2 game source tree** (already bundled for the website), not a reconstruction from the rendered website. The separately archived editable Blender project is older authoring material, not the same as the live game. The prior source archive recorded that the v4 deployed Site's source was commit `a521414a491a73245258a1b124eb8c1cf4350e1b`.

- Website: https://after-hours-raincheck.ansh-chauhan-6902.chatgpt.site
- Hosting: ChatGPT Sites / Cloudflare. Version 4; the prior export recorded it as public. No deployment was changed.
- Exact source archive: [private GitHub source at pinned commit 63bde6501cc594dcb8fc7e3dac59ab4d92272613](https://github.com/Anshieee/kelp-packets/tree/63bde6501cc594dcb8fc7e3dac59ab4d92272613/projects/raincheck).
- Archive contains all ten original files under `dist/`, including five original embedded asset packs, plus two original offline reproduction recipe files and 14 original release/QA source files extracted from the prior recovery bundle under `recovery/`.
- The tracked Site deployment-binding manifest (.openai/hosting.json), Git metadata, credentials, live data, browser/visitor sessions, and player saves are not included.

## Run the website

From the repository root:

```sh
cd raincheck-site
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8080/ in a current Firefox or Chromium browser with WebGL2. Click Play; WASD moves and mouse/drag looks around. Settings and journal explain the interactions, graphics and audio options. This static website needs no npm install, credentials, or backend. To publish on a replacement static host, serve only the contents of dist. No new publication was made or requested by this archive.

## Exact source and what remains distinct

- `dist/`: complete original deployed source, including the compiled game runtime and original JS asset packs, with original paths and bytes intact.
- `recovery/`: original authoring and release QA scripts, including `production/raincheck_front_ui.py` and floor-reflection code. Its README and SOURCE-ARCHIVE-PROVENANCE.md document the original source bundle, inputs and hashes. These are recovery scripts, not a claim to the full uncompiled game engine.
- `offline/`: exact original Night Mart Threshold production recipe and reproduction notes. This was a separate milestone; the source inputs linked in the original recipe are needed to recreate that standalone milestone. Its separate eight raw HTML parts remain in the source archive rather than being duplicated here.
- Editable older Blender asset source is separately preserved in the repository's `raincheck/` directory with reassembly instructions. The Blender file is not represented as the newest hosted scene.

## Integrity

The source tree and prior archive were independently read from the authorized private GitHub repository, not scraped from the live page. All ten dist files and both offline recipe files were confirmed present with original Git blob hash, size and mode in the destination tree after commit `320bc4d567a7b5ba20439db4aa0e556b93705893`. The original 14 recovery files were extracted without edits; their content and path checks passed. SOURCE-MANIFEST.tsv records expected Git blob hashes, sizes, modes and provenance. To verify a file after cloning, for example:

```sh
git hash-object --no-filters dist/assets/payload-03.js
# expected f1a1585a1e02f22b6dd05a2dfc9a7a554c4be6ad
git hash-object --no-filters dist/assets/payload-04.js
# expected 16572df9c1e7f7732d27c36b7724c69bdad9cd48
```

The archive is a byte-verified source transfer only. No live game play, GPU rendering, full regression tests, or fresh browser acceptance run was performed.
