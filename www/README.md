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

## Tests

The MISO prototype has two test layers:

```sh
npm run test:unit   # Vitest: pure stack/notes/geometry/DSL/store modules
npm run test:e2e    # Playwright: Play/Remap, axes, DSL drawer, share URLs, mobile
npm test            # both
```

Playwright starts a production build and preview server automatically. Install the browser once
with `npx playwright install chromium` if it is not already present.

## GitHub Pages deployment

`.github/workflows/deploy.yml` builds and deploys the site on every push to `main` (and via manual
`workflow_dispatch`). It derives `BASE_PATH` and `SITE_URL` from the repository so the same workflow
works for forks and renames. In the repository settings, set **Pages → Build and deployment →
Source** to **GitHub Actions** once.

## Structure

```text
scripts/sync-docs.mjs      imports spec markdown, rewrites links, parses benchmark + conformance matrix data
src/content.config.ts      docs collection schema
src/pages/index.astro      spec-first homepage: contract hero, 3-layer stack, pillars, conformance
src/pages/conformance.astro conformance dashboard: tool-matrix ring, fixture-verified runs, scoring
src/pages/benchmark.astro  full surveyed-server benchmark table and fixture result records
src/pages/vision.astro     vision page: ecosystem topology, possibilities carousel, dedicated MISO card
src/pages/miso.astro       unofficial MISO hex keyboard prototype: misoboard-style app panel, layouts/tunings, plug-in band
src/pages/docs/[...slug].astro  specification document pages
src/pages/docs/conformance/tool-matrix/  generated tool catalog: profile cards, per-profile tool cards, per-tool pages
src/pages/search-index.json.ts  client-side search index
src/layouts/BaseLayout.astro    global shell, announcement bar, theme bootstrap, header/footer
src/layouts/DocsLayout.astro    sidebar, TOC, prev/next navigation
src/layouts/ToolsLayout.astro  tool-matrix docs shell: sidebar, breadcrumbs, TOC
src/components/            header, footer, search dialog, logo
src/components/landing/    hero visual, session widget, hex keyboard, spec + conformance modals
src/styles/global.css      design tokens, light/dark themes, prose + responsive styles
src/styles/landing.css     warm cream/chocolate/cold-blue landing page + modals
src/styles/conformance.css conformance dashboard: tiles, ring, stacked bars, heat tables, toggles
src/styles/tools.css       tool catalog cards, profile summaries, dedicated tool pages
src/styles/tool-cards.css  tool card preview: paired widget, JSON model, inputs, safety strip
src/data/tool-cards.ts     authored tool card content for the 16 core tools
src/lib/json-highlight.ts  JSON syntax highlighting helper for tool output models
src/lib/miso/              typed MISO model: stack, tuning, notes, colors, geometry, DSL, controller store
src/styles/miso.css        MISO prototype styles: light app panel, honeycomb grid, plug-in band
tests/miso.spec.ts         Playwright E2E coverage for the MISO prototype
tests/unit/                Vitest unit coverage for the pure src/lib/miso modules
design/                    hero + vision source images (processed with ImageMagick)
public/images/             responsive hero and vision JPEG/WebP variants
scripts/prepare-hero.sh    regenerates hero and vision image variants from design/ sources
public/favicon.svg         site icon
```

## Routing

| Repository path | Site route |
|---|---|
| `README.md` | `/docs/overview/` |
| `bitwig-mcp-core/v0.md` | `/docs/bitwig-mcp-core/v0/` |
| `profiles/drum-machine.md` | `/docs/profiles/drum-machine/` |
| `conformance/README.md` | `/docs/conformance/` |
| `conformance/tool-matrix.json` | `/docs/conformance/tool-matrix/` profile cards → `/docs/conformance/tool-matrix/<profile>/` tool cards → `/docs/conformance/tool-matrix/<profile>/<tool>/` |
| `bench/README.md` | `/docs/bench/` |

Site pages: `/` is the spec-first homepage, `/conformance/` is the capability-scoped conformance
dashboard, `/benchmark/` is the surveyed-server scoreboard, `/vision/` is the ecosystem vision, and
`/miso/` is the unofficial MISO hex keyboard prototype inspired by misoboard.io. All share the top
navigation.

Edit `src/lib/docs.ts` to change sidebar labels, sections, or short document names.
