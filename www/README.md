# DAW MCP Specification — website

Astro site for the specification in this repository. It renders every markdown document from the
spec root, rewrites repository-relative links into site routes, copies linked assets (such as
`tool-matrix.json` and benchmark result records), and builds the landing-page stats and scoreboard
from the spec sources.

## Run locally

```sh
cd www
npm install
npm run dev
```

`predev` and `prebuild` run `scripts/sync-docs.mjs`, which imports the parent `spec/` markdown into
`src/content/docs/` and writes derived data to `src/data/stats.json`. Both generated locations are
gitignored. After editing a spec document, restart the dev server or run `npm run sync`.

## Build

```sh
npm run build
npm run preview
```

The site defaults to a root deployment (`/`). For a GitHub Pages project site, set the base path at
build time:

```sh
BASE_PATH=/daw-mcp-specification/ SITE_URL=https://vanuan.github.io npm run build
```

All internal routes, generated markdown links, asset links, and the search index respect
`BASE_PATH`.

## GitHub Pages deployment

`.github/workflows/deploy.yml` builds and deploys the site on every push to `main` (and via manual
`workflow_dispatch`). It derives `BASE_PATH` and `SITE_URL` from the repository so the same workflow
works for forks and renames. In the repository settings, set **Pages → Build and deployment →
Source** to **GitHub Actions** once.

## Structure

```text
scripts/sync-docs.mjs      imports spec markdown, rewrites links, parses benchmark data
src/content.config.ts      docs collection schema
src/pages/index.astro      spec-first homepage: observable contract, layers, pillars, scoreboard
src/pages/vision.astro     vision page: café hero, session simulator, playable hex keyboard
src/pages/docs/[...slug].astro  specification document pages
src/pages/search-index.json.ts  client-side search index
src/layouts/BaseLayout.astro    global shell, announcement bar, theme bootstrap, header/footer
src/layouts/DocsLayout.astro    sidebar, TOC, prev/next navigation
src/components/            header, footer, search dialog, logo
src/components/landing/    hero visual, session widget, hex keyboard, spec + conformance modals
src/styles/global.css      design tokens, light/dark themes, prose + responsive styles
src/styles/landing.css     warm cream/chocolate/cold-blue landing page + modals
design/                    hero source image (processed with ImageMagick)
public/images/             responsive hero JPEG/WebP variants
scripts/prepare-hero.sh    regenerates hero image variants from design/ source
public/favicon.svg         site icon
```

## Routing

| Repository path | Site route |
|---|---|
| `README.md` | `/docs/overview/` |
| `bitwig-mcp-core/v0.md` | `/docs/bitwig-mcp-core/v0/` |
| `profiles/drum-machine.md` | `/docs/profiles/drum-machine/` |
| `conformance/README.md` | `/docs/conformance/` |
| `bench/README.md` | `/docs/bench/` |

Site pages: `/` is the spec-first homepage and `/vision/` is the human-in-the-loop vision
(café hero, session simulator, playable MISO hex keyboard). Both share the top navigation.

Edit `src/lib/docs.ts` to change sidebar labels, sections, or short document names.
