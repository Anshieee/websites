# Websites

Source for every website Ansh owns, one folder per site. Each folder holds the source as archived in the private `chatgpt-archive` backup on 24 December 2026, extracted from the archive's own source ZIPs, plus the archive's `HANDOFF.md`, `SAVED-VERSIONS.md` and checksum manifests where it recorded them.

| Folder | Site | Live URL | Host | Files | Source last touched |
| --- | --- | --- | --- | --- | --- |
| `motif` | Motif, web design library | https://motif.vercel.app | Vercel (Next.js; also being deployed to Cloudflare Workers) | 625 | 2026-12-24 |
| `motif-compose` | Motif Compose | https://motif-compose.vercel.app | Vercel | 290 | 2026-12-24 |
| `motif-remix` | Motif Remix | https://motif-remix.vercel.app | Vercel | 322 | 2026-12-24 |
| `ansh-chauhan` | Portfolio | https://ansh-chauhan.vercel.app | Vercel | 163 | 2026-12-24 |
| `split-cubing` | split., speedcubing analytics | https://split-cubing.vercel.app | Vercel | 11 | 2026-12-24 |
| `minellion-training` | Minellion, Training Grounds | https://minellion-training.vercel.app | Vercel | 41 | 2026-12-24 |
| `rubiks-cube-stats` | split., cubing analytics | https://rubiks-cube-stats.vercel.app | Vercel | 2 | 2026-12-24 |
| `raincheck-site` | After Hours: Raincheck, WebGL2 game | https://raincheck-site.vercel.app | Vercel | 29 | 2026-12-24 |
| `refold-studio` | Refold Studio | https://refold-studio.vercel.app | Vercel, with a Render mirror | 126 | 2026-12-24 |
| `five-workshops` | Five Workshops | https://five-workshops-site-git-main-anshchampion-gmailcoms-projects.vercel.app | Vercel | 120 | 2026-12-24 |

All of these were originally published on ChatGPT Sites; those `*.chatgpt.site` addresses return 404 now that the ChatGPT plan has ended, and the Vercel deployments above are the live ones.

## Not in this repo

- **ansh-and-lebron** (https://ansh-and-lebron.netlify.app, Netlify): live, but its source is not in the archive, so there is no folder for it here.
- **kelp-app** (https://kelp-app.vercel.app): the Kelp product app. Its source belongs to the Kelp repository, not this one.
- **kelp-assistant** and **kelp-homepage-studies**: the archive holds pointers only, no source, so nothing was copied.
- **camphor.me**: source lives in chiragjha1/camphor, a shared company repository, so it was deliberately not copied here.

## Running a site locally

Most folders are static: serve the folder, or its `dist/` where one exists, with `python3 -m http.server 8000`. Refold Studio and Five Workshops build with esbuild: `npm install && npm run build`, then deploy `dist/`. Motif is a Vite app that runs as a Cloudflare Worker with an R2 binding named `BUCKET`; for a local production build it needs a placeholder `.openai/hosting.json` containing `{"r2":"BUCKET"}`.

## Provenance

Extracted from the private `chatgpt-archive` backup: the archived source ZIPs were unpacked in place and every non-website folder (exams, spreadsheets, research archives, the Raincheck Blender parts) was dropped. Nothing was rebuilt or edited. The original archive is unchanged and still holds the ZIPs, the Motif Remix v1 snapshot and the older portfolio preview.
