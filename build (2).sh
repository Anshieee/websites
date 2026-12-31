#!/usr/bin/env bash
# Restructure the imported ChatGPT-archive snapshot into one folder per website.
# Run with COMMIT=1 to write the README and force a single clean commit.
set -uo pipefail

SITES_MULTI="ansh-chauhan motif motif-compose motif-remix"
SITES_SINGLE="minellion-training split-cubing"
SITES_ALL="motif motif-compose motif-remix ansh-chauhan split-cubing minellion-training raincheck-site refold-studio five-workshops rubiks-cube-stats"

echo "== recording last-touched dates =="
declare -A TOUCHED
for s in $SITES_ALL; do
  if [ -d "$s" ]; then
    TOUCHED[$s]=$(git log -1 --format=%cs -- "$s" || echo unknown)
  else
    TOUCHED[$s]="not in archive"
  fi
  echo "$s ${TOUCHED[$s]}"
done

echo "== extracting multipart sources =="
for s in $SITES_MULTI; do
  if ls "$s"/source-part-*.zip >/dev/null 2>&1; then
    tmp=$(mktemp -d)
    for z in $(ls "$s"/source-part-*.zip | sort); do
      unzip -o -q "$z" -d "$tmp"
    done
    rm -f "$s"/source-part-*.zip
    if [ -d "$tmp/source" ]; then cp -a "$tmp/source/." "$s"/; else cp -a "$tmp/." "$s"/; fi
    rm -rf "$tmp"
    echo "extracted $s"
  else
    echo "no zip parts for $s"
  fi
done

echo "== extracting single-zip sources =="
for s in $SITES_SINGLE; do
  if [ -f "$s/source.zip" ]; then
    tmp=$(mktemp -d)
    unzip -o -q "$s/source.zip" -d "$tmp"
    rm -f "$s/source.zip"
    if [ -d "$tmp/source" ]; then cp -a "$tmp/source/." "$s"/; else cp -a "$tmp/." "$s"/; fi
    rm -rf "$tmp"
    echo "extracted $s"
  else
    echo "no source.zip for $s"
  fi
done

echo "== dropping non-website folders =="
rm -rf agile-project-management-exam github-inventory hindi-no-littering-posters \
       kelp kelp-assistant kelp-homepage-studies library ml1-exam \
       minellion-training-material open-source-pr-candidates pds-exam raincheck \
       research-outreach sanskrit-word-alignment spreadsheets tagda-timer visual-studies

echo "== counting files =="
declare -A COUNT
for s in $SITES_ALL; do
  if [ -d "$s" ]; then COUNT[$s]=$(find "$s" -type f | wc -l | tr -d ' '); else COUNT[$s]=0; fi
  echo "$s ${COUNT[$s]} files"
done

set +o pipefail
set +e

echo "== secret scan: suspicious files =="
find . -path ./.git -prune -o -type f \
  \( -name '.env' -o -name '.env.*' -o -name '*.pem' -o -name '*.key' -o -name 'id_rsa*' \
     -o -name '*.p12' -o -name '*.pfx' -o -name '.npmrc' -o -name '.netrc' -o -name '*.keystore' \
     -o -name '.dev.vars' -o -name '*.publishsettings' \) -print 2>/dev/null | sed -n '1,40p'

echo "== secret scan: credential-shaped strings (file:line only, values not printed) =="
scan() {
  local name="$1" pat="$2" files count
  files=$(grep -rIlE --exclude-dir=.git --exclude-dir=node_modules -e "$pat" . 2>/dev/null)
  count=$(printf '%s' "$files" | grep -c . )
  echo "-- $name: $count file(s)"
  if [ "$count" -gt 0 ]; then
    printf '%s\n' "$files" | sed -n '1,15p'
    grep -rInE --exclude-dir=.git --exclude-dir=node_modules -e "$pat" . 2>/dev/null | cut -d: -f1,2 | sed -n '1,25p'
  fi
}
scan "openai sk-" 'sk-[A-Za-z0-9]{20,}'
scan "stripe live" 'sk_live_[A-Za-z0-9]{10,}'
scan "github token" '(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|gho_[A-Za-z0-9]{20,})'
scan "aws key id" 'AKIA[0-9A-Z]{16}'
scan "slack token" 'xox[baprs]-[A-Za-z0-9-]{10,}'
scan "google api key" 'AIza[0-9A-Za-z_-]{30,}'
scan "private key block" 'BEGIN [A-Z ]*PRIVATE KEY'
scan "jwt" 'eyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.'
scan "supabase service role" 'service_role'
scan "key or password assignment" '(api[_-]?key|apikey|secret[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|password)[[:space:]]*[:=][[:space:]]*["'"'"'][^"'"'"']{8,}'

echo "== scan complete =="
set -eo pipefail

if [ "${COMMIT:-0}" != "1" ]; then
  echo "scan-only run, not committing"
  exit 0
fi

echo "== writing README =="
{
  echo "# Websites"
  echo
  echo "Source for every website Ansh owns, one folder per site. Each folder holds the source as archived in the private \`chatgpt-archive\` backup on 24 December 2026, extracted from the archive's own source ZIPs, plus the archive's \`HANDOFF.md\`, \`SAVED-VERSIONS.md\` and checksum manifests where it recorded them."
  echo
  echo "| Folder | Site | Live URL | Host | Files | Source last touched |"
  echo "| --- | --- | --- | --- | --- | --- |"
  printf '| `motif` | Motif, web design library | https://motif.vercel.app | Vercel (Next.js; also being deployed to Cloudflare Workers) | %s | %s |\n' "${COUNT[motif]}" "${TOUCHED[motif]}"
  printf '| `motif-compose` | Motif Compose | https://motif-compose.vercel.app | Vercel | %s | %s |\n' "${COUNT[motif-compose]}" "${TOUCHED[motif-compose]}"
  printf '| `motif-remix` | Motif Remix | https://motif-remix.vercel.app | Vercel | %s | %s |\n' "${COUNT[motif-remix]}" "${TOUCHED[motif-remix]}"
  printf '| `ansh-chauhan` | Portfolio | https://ansh-chauhan.vercel.app | Vercel | %s | %s |\n' "${COUNT[ansh-chauhan]}" "${TOUCHED[ansh-chauhan]}"
  printf '| `split-cubing` | split., speedcubing analytics | https://split-cubing.vercel.app | Vercel | %s | %s |\n' "${COUNT[split-cubing]}" "${TOUCHED[split-cubing]}"
  printf '| `minellion-training` | Minellion, Training Grounds | https://minellion-training.vercel.app | Vercel | %s | %s |\n' "${COUNT[minellion-training]}" "${TOUCHED[minellion-training]}"
  printf '| `rubiks-cube-stats` | split., cubing analytics | https://rubiks-cube-stats.vercel.app | Vercel | %s | %s |\n' "${COUNT[rubiks-cube-stats]}" "${TOUCHED[rubiks-cube-stats]}"
  printf '| `raincheck-site` | After Hours: Raincheck, WebGL2 game | https://raincheck-site.vercel.app | Vercel | %s | %s |\n' "${COUNT[raincheck-site]}" "${TOUCHED[raincheck-site]}"
  printf '| `refold-studio` | Refold Studio | https://refold-studio.vercel.app | Vercel, with a Render mirror | %s | %s |\n' "${COUNT[refold-studio]}" "${TOUCHED[refold-studio]}"
  printf '| `five-workshops` | Five Workshops | https://five-workshops-site-git-main-anshchampion-gmailcoms-projects.vercel.app | Vercel | %s | %s |\n' "${COUNT[five-workshops]}" "${TOUCHED[five-workshops]}"
  echo
  echo "All of these were originally published on ChatGPT Sites; those \`*.chatgpt.site\` addresses return 404 now that the ChatGPT plan has ended, and the Vercel deployments above are the live ones."
  echo
  echo "## Not in this repo"
  echo
  echo "- **ansh-and-lebron** (https://ansh-and-lebron.netlify.app, Netlify): live, but its source is not in the archive, so there is no folder for it here."
  echo "- **kelp-app** (https://kelp-app.vercel.app): the Kelp product app. Its source belongs to the Kelp repository, not this one."
  echo "- **kelp-assistant** and **kelp-homepage-studies**: the archive holds pointers only, no source, so nothing was copied."
  echo "- **camphor.me**: source lives in chiragjha1/camphor, a shared company repository, so it was deliberately not copied here."
  echo
  echo "## Running a site locally"
  echo
  echo "Most folders are static: serve the folder, or its \`dist/\` where one exists, with \`python3 -m http.server 8000\`. Refold Studio and Five Workshops build with esbuild: \`npm install && npm run build\`, then deploy \`dist/\`. Motif is a Vite app that runs as a Cloudflare Worker with an R2 binding named \`BUCKET\`; for a local production build it needs a placeholder \`.openai/hosting.json\` containing \`{\"r2\":\"BUCKET\"}\`."
  echo
  echo "## Provenance"
  echo
  echo "Extracted from the private \`chatgpt-archive\` backup: the archived source ZIPs were unpacked in place and every non-website folder (exams, spreadsheets, research archives, the Raincheck Blender parts) was dropped. Nothing was rebuilt or edited. The original archive is unchanged and still holds the ZIPs, the Motif Remix v1 snapshot and the older portfolio preview."
} > README.md

echo "== committing clean tree =="
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
rm -rf .github build.sh
git checkout --orphan clean-tree
git add -A
git commit -q -m "Websites: one folder per site"
git push origin clean-tree:main --force
echo "== done =="
git log --oneline -1
git ls-tree --name-only HEAD
