# Websites

Source for every website Ansh owns, one folder per site. Each folder holds the source as archived in the private `chatgpt-archive` backup on 24 December 2026, extracted from the archive's own source ZIPs, plus the archive's `HANDOFF.md`, `SAVED-VERSIONS.md` and checksum manifests where it recorded them.

Every live URL below was loaded on 1 January 2027 and the page it served was compared with the folder's own built `index.html`. Nine matched byte for byte. `motif` serves its own page at its new address but the folder holds source only, so there was no built file to compare it against.

| [Motif](https://motif.kl9p0g.workers.dev) | [Portfolio](https://ansh-chauhan.vercel.app) |
| --- | --- |
| [<img src="media/motif.webp" width="400" alt="Motif: a wall of website covers, then the atlas and ring views, then one site's colours and screenshots">](https://motif.kl9p0g.workers.dev) | [<img src="media/portfolio.webp" width="400" alt="Portfolio: scrolling from a painted building past the Kelp, Motif and Compose sections to a desk by the sea">](https://ansh-chauhan.vercel.app) |

| Folder | Site | Live URL | Host | Files | Source last touched |
| --- | --- | --- | --- | --- | --- |
| `motif` | Motif, web design library | https://motif.kl9p0g.workers.dev | Cloudflare Workers | 625 | 2026-12-24 |
| `motif-compose` | Motif Compose | https://motif-compose.vercel.app | Vercel | 290 | 2026-12-24 |
| `motif-remix` | Motif Remix | https://motif-remix.vercel.app | Vercel | 322 | 2026-12-24 |
| `ansh-chauhan` | Portfolio | https://ansh-chauhan.vercel.app | Vercel | 163 | 2026-12-24 |
| `split-cubing` | split., speedcubing analytics | https://split-cubing.vercel.app | Vercel | 11 | 2026-12-24 |
| `minellion-training` | Minellion, Training Grounds | https://minellion-training.vercel.app | Vercel | 41 | 2026-12-24 |
| `rubiks-cube-stats` | split., cubing analytics, single-file snapshot | https://rubiks-cube-stats.vercel.app | Vercel | 2 | 2026-12-24 |
| `raincheck-site` | After Hours: Raincheck, WebGL2 game | https://after-hours-raincheck.pages.dev | Cloudflare Pages | 29 | 2026-12-24 |
| `refold-studio` | Refold Studio | https://refold-studio.vercel.app | Vercel, with a Render mirror at https://refold.onrender.com | 126 | 2026-12-24 |
| `five-workshops` | Five Workshops, the Refold "Five ways to use Refold" edition | https://five-workshops-site.vercel.app | Vercel | 120 | 2026-12-24 |

## Addresses that are not these sites

- **motif**. `https://motif.vercel.app` belongs to a different app: a shadcn demo dashboard with placeholder "Baskets" cards and colleagues named Justin, Jimi, Thijs, Daan and Tobias. It is not the design library. The original address, `https://motif.ansh-chauhan-6902.chatgpt.site`, returns 404. The folder's own `README.md` is still the starter template's, which is why it reads "Sites Vinext starter".
- **raincheck-site**. `https://raincheck-site.vercel.app` now serves a different project, a fuel price product also called Raincheck, with the headline "Get gas at your own price". It is not the After Hours game. The original address, `https://after-hours-raincheck.ansh-chauhan-6902.chatgpt.site`, returns 404.

## Rows that changed on 1 January 2027

- `motif` pointed at `https://motif.vercel.app`, which serves a different app.
- `five-workshops` pointed at a `...-git-main-...` preview URL that redirects to a Vercel login. The public deployment is `https://five-workshops-site.vercel.app`. Its page title reads "Refold Studio 7.2" because Five Workshops is built from the Refold codebase, but the page it serves is the Five Workshops gallery, "Five ways to use Refold", and its built HTML is byte for byte the file in `five-workshops/dist`.

Most of these were originally published on ChatGPT Sites, and those `*.chatgpt.site` addresses return 404 now that the ChatGPT plan has ended.

## Not in this repo

- **ansh-and-lebron** (https://ansh-and-lebron.netlify.app, Netlify): live, but its source is not in the archive, so there is no folder for it here.
- **kelp-app** (https://kelp-app.vercel.app): the Kelp product app. Its source belongs to the Kelp repository, not this one.
- **kelp-assistant** and **kelp-homepage-studies**: the archive holds pointers only, no source, so nothing was copied.
- **camphor.me**: source lives in chiragjha1/camphor, a shared company repository, so it was deliberately not copied here.

## Running a site locally

Most folders are static: serve the folder, or its `dist/` where one exists, with `python3 -m http.server 8000`. Refold Studio and Five Workshops build with esbuild: `npm install && npm run build`, then deploy `dist/`. Motif is a Vite app that runs as a Cloudflare Worker with an R2 binding named `BUCKET`; for a local production build it needs a placeholder `.openai/hosting.json` containing `{"r2":"BUCKET"}`.

## Provenance

Extracted from the private `chatgpt-archive` backup: the archived source ZIPs were unpacked in place and every non-website folder (exams, spreadsheets, research archives, the Raincheck Blender parts) was dropped. Nothing was rebuilt. One edit since: in `ansh-chauhan`, the Kelp, Motif and Compose links now point at live addresses instead of the dead `chatgpt.site` ones. The original archive is unchanged and still holds the ZIPs, the Motif Remix v1 snapshot and the older portfolio preview.
