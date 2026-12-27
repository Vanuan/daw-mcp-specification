#!/usr/bin/env node
/**
 * Imports the specification markdown that lives in the parent repository into
 * the Astro content collection, rewrites repository-relative links into site
 * routes, copies linked assets, and derives the structured data used by the
 * landing page and benchmark tables.
 *
 * Run automatically before `dev`/`build` (see package.json), or manually with
 * `npm run sync`.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(__dirname, '..');
const SPEC_DIR = path.resolve(SITE_DIR, '..');
const DOCS_OUT = path.join(SITE_DIR, 'src/content/docs');
const PUBLIC_SPEC = path.join(SITE_DIR, 'public/spec');
const DATA_OUT = path.join(SITE_DIR, 'src/data');

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  'www',
  'dist',
  '.astro',
  '__pycache__',
  '.venv',
]);

const SECTION_BY_TOP = {
  'bitwig-mcp-core': 'core',
  profiles: 'profiles',
  extensions: 'extensions',
  conformance: 'conformance',
  bench: 'benchmark',
  fixtures: 'fixtures',
};

const ORDER_BY_PATH = {
  'README.md': 1,
  'bitwig-mcp-core/v0.md': 1,
  'profiles/drum-machine.md': 1,
  'extensions.md': 1,
  'extensions/matching.md': 2,
  'extensions/bass.md': 3,
  'conformance/README.md': 1,
  'conformance/tool-matrix.md': 2,
  'conformance/adapters/README.md': 3,
  'bench/README.md': 1,
  'bench/eval/README.md': 2,
  'bench/support-matrix.md': 3,
  'bench/prior-art.md': 4,
  'bench/capability-gaps.md': 5,
  'bench/results/README.md': 6,
  'fixtures/README.md': 1,
};

async function walk(dir, base = dir, out = []) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.') continue;
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full, base, out);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(path.relative(base, full).split(path.sep).join('/'));
    }
  }
  return out;
}

function sectionFor(rel) {
  if (rel === 'README.md') return 'overview';
  if (rel === 'extensions.md') return 'extensions';
  return SECTION_BY_TOP[rel.split('/')[0]] ?? 'other';
}

const BASE_PATH = (() => {
  const raw = process.env.BASE_PATH ?? '/';
  if (raw === '/' || raw === '') return '/';
  return `/${raw.replace(/^\/+|\/+$/g, '')}/`;
})();

function withBase(href) {
  if (!href.startsWith('/')) return href;
  return `${BASE_PATH.replace(/\/$/, '')}${href}`;
}

function docRoute(rel) {
  const clean = rel.replace(/\.md$/, '');
  if (clean === 'README') return withBase('/docs/overview/');
  if (clean.endsWith('/README')) {
    return withBase(`/docs/${clean.slice(0, -'/README'.length)}/`);
  }
  return withBase(`/docs/${clean}/`);
}

function stripMarkdown(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, max = 190) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).trimEnd()}…`;
}

function extractTitle(body, fallback) {
  const match = body.match(/^#\s+(.+?)\s*$/m);
  return match ? stripMarkdown(match[1]) : fallback;
}

function extractDescription(body) {
  const lines = body.split(/\r?\n/);
  let inFence = false;
  const paragraph = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('```') || line.startsWith('~~~')) {
      inFence = !inFence;
      if (paragraph.length) break;
      continue;
    }
    if (inFence) continue;

    if (!paragraph.length) {
      if (!line) continue;
      if (line.startsWith('#')) continue;
      const metadata = line.match(/^\*\*([^*]+):\*\*\s*(.+)$/);
      if (metadata) {
        const key = metadata[1].trim().toLowerCase();
        const value = metadata[2].trim();
        const shortMeta =
          [
            'status',
            'date',
            'profile version',
            'registry',
            'must/should/may',
            'transport',
            'parent',
            'related',
            'profile',
            'reference implementation',
          ].includes(key) || value.length < 70;
        if (shortMeta) continue;
        paragraph.push(value);
        continue;
      }
      if (line.startsWith('|') || line.startsWith('>') || line.startsWith('---')) continue;
    }

    if (!line) {
      if (paragraph.length) break;
      continue;
    }
    paragraph.push(line);
  }

  return truncate(stripMarkdown(paragraph.join(' ')));
}

function stripLeadingTitle(body) {
  return body.replace(/^\s*#\s+.*(?:\r?\n)+/, '').trimStart();
}

function estimateReadingMinutes(body) {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function yamlString(value) {
  return JSON.stringify(value);
}


function isExternal(target) {
  return (
    /^[a-z][a-z0-9+.-]*:/i.test(target) ||
    target.startsWith('//') ||
    target.startsWith('#')
  );
}

async function main() {
  await fs.rm(DOCS_OUT, { recursive: true, force: true });
  await fs.rm(PUBLIC_SPEC, { recursive: true, force: true });
  await fs.mkdir(DOCS_OUT, { recursive: true });
  await fs.mkdir(PUBLIC_SPEC, { recursive: true });
  await fs.mkdir(DATA_OUT, { recursive: true });

  const files = (await walk(SPEC_DIR)).sort();
  const fileSet = new Set(files);
  const copiedAssets = new Set();
  const sources = new Map();
  const titles = new Map();
  for (const rel of files) {
    const source = await fs.readFile(path.join(SPEC_DIR, rel), 'utf8');
    sources.set(rel, source);
    titles.set(rel, extractTitle(source, rel));
  }

  async function copyAsset(rel) {
    if (copiedAssets.has(rel)) return;
    copiedAssets.add(rel);
    const from = path.join(SPEC_DIR, rel);
    const to = path.join(PUBLIC_SPEC, rel);
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.copyFile(from, to);
  }

  async function rewriteTarget(rel, target) {
    const hashIndex = target.indexOf('#');
    const rawPath = hashIndex === -1 ? target : target.slice(0, hashIndex);
    const hash = hashIndex === -1 ? '' : target.slice(hashIndex);
    if (!rawPath) return null;

    let decoded;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      decoded = rawPath;
    }

    const resolved = path.posix.normalize(
      path.posix.join(path.posix.dirname(rel), decoded),
    );

    // A few docs use a link relative to the repository root; guard against
    // escaping the spec directory.
    if (resolved.startsWith('..')) return null;

    if (resolved.endsWith('.md')) {
      if (fileSet.has(resolved)) {
        return { href: `${docRoute(resolved)}${hash}`, resolved, isDoc: true };
      }
      // Tolerate links that omit a directory README.
      const readme = `${resolved.replace(/\/$/, '')}/README.md`;
      if (fileSet.has(readme)) {
        return { href: `${docRoute(readme)}${hash}`, resolved: readme, isDoc: true };
      }
      return null;
    }

    const assetPath = path.join(SPEC_DIR, resolved);
    try {
      const stat = await fs.stat(assetPath);
      if (stat.isFile()) {
        await copyAsset(resolved);
        return { href: `${withBase(`/spec/${resolved}`)}${hash}`, resolved, isDoc: false };
      }
    } catch {
      // Missing target: leave the original link untouched.
    }
    return null;
  }

  let docCount = 0;
  for (const rel of files) {
    const source = sources.get(rel);
    const title = titles.get(rel);
    const body = stripLeadingTitle(source);
    // Rewrite repository-relative links outside fenced code blocks.
    const fenced = /(^```[\s\S]*?^```[^\n]*$|^~~~[\s\S]*?^~~~[^\n]*$)/gm;
    const chunks = body.split(fenced);
    const rewrittenChunks = [];
    for (let i = 0; i < chunks.length; i += 1) {
      if (i % 2 === 1) {
        rewrittenChunks.push(chunks[i]);
        continue;
      }
      const chunk = chunks[i];
      const matches = [
        ...chunk.matchAll(/\[([^\]]+)\]\((<[^>\s]+>|[^)\s]+)(\s+"[^"]*")?\)/g),
      ];
      if (!matches.length) {
        rewrittenChunks.push(chunk);
        continue;
      }
      let result = '';
      let last = 0;
      for (const match of matches) {
        result += chunk.slice(last, match.index);
        const rawLabel = match[1];
        const rawTarget = match[2];
        const titleAttr = match[3] ?? '';
        const target = rawTarget.replace(/^<|>$/g, '');
        const info = isExternal(target) ? null : await rewriteTarget(rel, target);
        if (!info) {
          result += match[0];
        } else {
          const labelPlain = rawLabel.replace(/^`|`$/g, '').trim();
          const labelIsDocPath =
            !/\s/.test(labelPlain) && /\.md$/i.test(labelPlain);
          const nextLabel =
            labelIsDocPath && info.isDoc
              ? (titles.get(info.resolved) ?? path.posix.basename(info.resolved, '.md'))
              : rawLabel;
          result += `[${nextLabel}](${info.href}${titleAttr})`;
        }
        last = match.index + match[0].length;
      }
      result += chunk.slice(last);
      rewrittenChunks.push(result);
    }
    const rewritten = rewrittenChunks.join('');
    const description = extractDescription(rewritten);
    const frontmatter = [
      '---',
      `title: ${yamlString(title)}`,
      `description: ${yamlString(description)}`,
      `section: ${yamlString(sectionFor(rel))}`,
      `sourcePath: ${yamlString(rel)}`,
      `order: ${ORDER_BY_PATH[rel] ?? 50}`,
      `minutesRead: ${estimateReadingMinutes(rewritten)}`,
      '---',
      '',
    ].join('\n');

    // The monolithic tool-matrix tables are rendered by the generated tool catalog
    // pages (/docs/conformance/tool-matrix/) from conformance/tool-matrix.json.
    if (rel === 'conformance/tool-matrix.md') continue;

    const outPath = path.join(DOCS_OUT, rel);
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, `${frontmatter}${rewritten}`, 'utf8');
    docCount += 1;
  }

  // Ensure every linked asset exists even if it was only used in raw copy mode.
  for (const rel of files) {
    if (rel === 'conformance/tool-matrix.md') await copyAsset('conformance/tool-matrix.json');
    if (rel === 'bench/results/README.md') {
      const resultsDir = path.join(SPEC_DIR, 'bench/results');
      for (const entry of await fs.readdir(resultsDir)) {
        if (entry.endsWith('.json')) await copyAsset(`bench/results/${entry}`);
      }
    }
  }

  const stats = await buildSiteData();
  await fs.writeFile(
    path.join(DATA_OUT, 'stats.json'),
    `${JSON.stringify(stats, null, 2)}\n`,
    'utf8',
  );
  const toolsData = await buildToolsData();
  await fs.writeFile(
    path.join(DATA_OUT, 'tools.json'),
    `${JSON.stringify(toolsData, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `Synced ${docCount} docs and ${copiedAssets.size} assets from ${path.relative(SITE_DIR, SPEC_DIR) || '.'}`,
  );
}

async function buildToolsData() {
  const matrix = JSON.parse(
    await fs.readFile(path.join(SPEC_DIR, 'conformance/tool-matrix.json'), 'utf8'),
  );
  const aliasesByCanonical = {};
  for (const [alias, mapping] of Object.entries(matrix.mappings ?? {})) {
    const canonical = mapping.canonical ?? '';
    const targets = new Set([canonical, ...(mapping.additionalCanonical ?? [])].filter(Boolean));
    for (const target of targets) {
      (aliasesByCanonical[target] ??= []).push({
        alias,
        canonical,
        viaAdditional: target !== canonical,
        match: mapping.match ?? 'unknown',
        profile: mapping.profile ?? '',
        note: mapping.note ?? '',
      });
    }
  }
  const bridgeEndpointsByCanonical = {};
  for (const [endpoint, mapping] of Object.entries(matrix.bridgeEndpoints ?? {})) {
    const targets = String(mapping.canonical ?? '').split('/').filter(Boolean);
    for (const target of targets) {
      (bridgeEndpointsByCanonical[target] ??= []).push({
        endpoint,
        canonical: mapping.canonical ?? '',
        match: mapping.match ?? 'unknown',
        note: mapping.note ?? '',
      });
    }
  }
  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    registry: matrix.registry ?? 'unknown',
    tierSemantics: matrix.tierSemantics ?? {},
    profiles: matrix.profiles ?? [],
    aliasesByCanonical,
    bridgeEndpointsByCanonical,
  };
}

function parseMarkdownTable(lines, startIndex) {
  const rows = [];
  let header = null;
  for (let i = startIndex; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line.startsWith('|')) {
      if (header && rows.length) break;
      if (header) break;
      continue;
    }
    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
    if (!header) {
      header = cells;
      continue;
    }
    if (cells.every((cell) => /^:?-{2,}:?$/.test(cell.replace(/\s/g, '')))) continue;
    rows.push(
      Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ''])),
    );
  }
  return rows;
}

function cleanCell(value) {
  return value
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function toNumber(value, fallback = 0) {
  const match = String(value).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : fallback;
}

async function buildSiteData() {
  const benchMd = await fs.readFile(path.join(SPEC_DIR, 'bench/README.md'), 'utf8');
  const lines = benchMd.split(/\r?\n/);
  const scoreboardHeading = lines.findIndex((line) => line.startsWith('## 2. Scoreboard'));
  const table = scoreboardHeading === -1 ? [] : parseMarkdownTable(lines, scoreboardHeading + 1);
  const coreToolsHeader = Object.keys(table[0] ?? {}).find((key) =>
    /^Core tools \(of \d+\)$/.test(key),
  );
  const drumToolsHeader = Object.keys(table[0] ?? {}).find((key) =>
    /^Drum tools \(of \d+\)$/.test(key),
  );
  const scoreboard = table.map((row) => ({
    project: cleanCell(row.Project ?? ''),
    coreTools: coreToolsHeader ? toNumber(row[coreToolsHeader]) : toNumber(row['Core tools (of 12)']),
    corePct: toNumber(row['Core %']),
    drumTools: drumToolsHeader ? toNumber(row[drumToolsHeader]) : 0,
    drumPct: toNumber(row['Drum %']),
    fixtureVerified: cleanCell(row['Fixture-verified'] ?? ''),
    notes: cleanCell(row.Notes ?? ''),
  }));

  const matrix = JSON.parse(
    await fs.readFile(path.join(SPEC_DIR, 'conformance/tool-matrix.json'), 'utf8'),
  );
  const profiles = (matrix.profiles ?? []).map((profile) => {
    const tools = profile.tools ?? [];
    const required = tools.filter((tool) => tool.tier === 'required' || tool.tier === 'baseline');
    return {
      id: profile.id,
      type: profile.type,
      capabilities: profile.capabilities?.length ?? 0,
      tools: tools.length,
      required: required.length,
      scoped: tools.length - required.length,
    };
  });
  const uniqueTools = new Set(
    (matrix.profiles ?? []).flatMap((profile) => (profile.tools ?? []).map((tool) => tool.tool)),
  );
  const coreProfile = profiles.find((profile) => profile.type === 'core') ?? {};
  const drumProfile = profiles.find((profile) => profile.type === 'profile') ?? {};
  const extensionProfiles = profiles.filter((profile) => profile.type === 'extension');

  const totalsBy = (values) =>
    values.reduce((acc, value) => {
      acc[value] = (acc[value] ?? 0) + 1;
      return acc;
    }, {});
  const allToolEntries = (matrix.profiles ?? []).flatMap((profile) => profile.tools ?? []);
  const conformanceProfiles = (matrix.profiles ?? []).map((profile) => {
    const tools = profile.tools ?? [];
    const kinds = { read: 0, 'read-write': 0, write: 0, 'write-async': 0 };
    let required = 0;
    let baseline = 0;
    let optional = 0;
    for (const tool of tools) {
      if (tool.kind in kinds) kinds[tool.kind] += 1;
      if (tool.tier === 'required') required += 1;
      else if (tool.tier === 'baseline') baseline += 1;
      else if (tool.tier === 'optional') optional += 1;
    }
    return {
      id: profile.id,
      type: profile.type,
      capabilities: (profile.capabilities ?? []).length,
      tools: tools.length,
      required,
      baseline,
      optional,
      kinds,
    };
  });
  const allToolNames = allToolEntries.map((tool) => tool.tool);
  const toolNameCounts = allToolNames.reduce((acc, name) => {
    acc[name] = (acc[name] ?? 0) + 1;
    return acc;
  }, {});
  const sharedTools = Object.keys(toolNameCounts)
    .filter((name) => toolNameCounts[name] > 1)
    .sort();
  const mappingEntries = Object.values(matrix.mappings ?? {});
  const mappingsByMatch = totalsBy(mappingEntries.map((mapping) => mapping.match ?? 'unknown'));

  const resultsDir = path.join(SPEC_DIR, 'bench/results');
  const resultFiles = (await fs.readdir(resultsDir)).filter((file) => file.endsWith('.json'));
  const results = [];
  for (const file of resultFiles.sort()) {
    const record = JSON.parse(await fs.readFile(path.join(resultsDir, file), 'utf8'));
    const fixtures = record.results?.fixtures ?? [];
    results.push({
      file,
      server: record.server?.name ?? file,
      version: record.server?.version ?? '',
      repository: record.server?.repository ?? null,
      evaluatedAt: record.evaluatedAt ?? '',
      method: record.method ?? '',
      levels: record.results?.levels ?? [],
      fixturesTotal: fixtures.length,
      fixturesPassed: fixtures.filter((fixture) => fixture.status === 'pass').length,
      capabilities: record.declared?.capabilities ?? [],
      profiles: record.declared?.profiles ?? [],
      extensions: record.declared?.extensions ?? [],
      fixtures: fixtures.map((fixture) => ({
        id: fixture.id ?? '',
        tool: fixture.tool ?? '',
        capability: fixture.capability ?? null,
        status: fixture.status ?? 'not_run',
        message: fixture.message ?? '',
        durationMs: fixture.durationMs ?? null,
      })),
    });
  }

  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    core: {
      id: coreProfile.id ?? 'bitwig-mcp-core/v0',
      tools: coreProfile.tools ?? 16,
      required: coreProfile.required ?? 12,
      optional: coreProfile.scoped ?? 4,
      capabilities: (coreProfile.capabilities ?? 9) - 1,
      optionalCapabilities: 1,
    },
    drum: {
      id: drumProfile.id ?? 'bitwig-drum-mcp-profile/v0',
      tools: drumProfile.tools ?? 20,
      capabilities: drumProfile.capabilities ?? 11,
    },
    totals: {
      toolEntries: (matrix.profiles ?? []).reduce(
        (sum, profile) => sum + (profile.tools?.length ?? 0),
        0,
      ),
      uniqueTools: uniqueTools.size,
      profiles: profiles.length,
      extensions: extensionProfiles.length,
    },
    profiles,
    conformance: {
      registry: matrix.registry ?? 'unknown',
      sources: matrix.sources ?? [],
      totals: {
        entries: allToolNames.length,
        uniqueTools: Object.keys(toolNameCounts).length,
        sharedTools,
        profiles: conformanceProfiles.length,
        profileTypes: totalsBy(conformanceProfiles.map((profile) => profile.type)),
        capabilities: (matrix.profiles ?? []).reduce(
          (sum, profile) => sum + (profile.capabilities ?? []).length,
          0,
        ),
        mappings: mappingEntries.length,
        mappingsByMatch,
        bridgeEndpoints: Object.keys(matrix.bridgeEndpoints ?? {}).length,
        kinds: totalsBy(allToolEntries.map((tool) => tool.kind)),
        tiers: totalsBy(allToolEntries.map((tool) => tool.tier)),
      },
      profiles: conformanceProfiles,
    },
    scoreboard,
    results,
  };
}

main().catch((error) => {
  console.error('Failed to sync specification docs:', error);
  process.exitCode = 1;
});
