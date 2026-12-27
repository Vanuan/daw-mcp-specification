import { href } from './site';

export interface NavSection {
  id: string;
  label: string;
  description: string;
  accent: string;
}

export const SECTIONS: NavSection[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Why the spec exists and how the layers fit together.',
    accent: 'cyan',
  },
  {
    id: 'core',
    label: 'Core profile',
    description: 'The small, generic, required base contract.',
    accent: 'orange',
  },
  {
    id: 'profiles',
    label: 'Profiles',
    description: 'Domain contracts layered on top of the core.',
    accent: 'violet',
  },
  {
    id: 'extensions',
    label: 'Extensions',
    description: 'Optional workflow capabilities, discovered through capabilities.',
    accent: 'green',
  },
  {
    id: 'conformance',
    label: 'Conformance',
    description: 'Certification levels, scoring, fixtures, and the tool matrix.',
    accent: 'blue',
  },
  {
    id: 'benchmark',
    label: 'Benchmark',
    description: 'Ecosystem scoreboard, evaluation runner, and support matrices.',
    accent: 'yellow',
  },
  {
    id: 'fixtures',
    label: 'Fixtures',
    description: 'Conformance fixture format, storage, and replay rules.',
    accent: 'pink',
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section]));

const NAV_LABELS: Record<string, string> = {
  README: 'Specification overview',
  'daw-mcp-core/v0.2': 'Core profile (v0.2)',
  'profiles/drum-machine': 'Drum Machine profile',
  extensions: 'Extension catalog',
  'extensions/matching': 'Matching extension',
  'extensions/bass': 'Bass extension',
  'conformance/README': 'Conformance suite',
  'conformance/tool-matrix': 'Tool conformance matrix',
  'conformance/adapters/README': 'Semantic adapters',
  'bench/README': 'Benchmark & scoreboard',
  'bench/eval/README': 'Executable core evaluation',
  'bench/support-matrix': 'Support matrix',
  'bench/prior-art': 'Prior art',
  'bench/capability-gaps': 'Capability gaps',
  'bench/results/README': 'Result records',
  'fixtures/README': 'Fixtures',
};

export function cleanId(id: string): string {
  return id.replace(/\.md$/, '').replace(/^\/+|\/+$/g, '');
}

/** Site-relative route (without base) for a content collection id. */
export function routePathForId(id: string): string {
  const clean = cleanId(id);
  if (clean === 'README') return '/docs/overview/';
  if (clean.endsWith('/README')) {
    return `/docs/${clean.slice(0, -'/README'.length)}/`;
  }
  return `/docs/${clean}/`;
}

/** Astro catch-all param for `docs/[...slug].astro`. */
export function slugForId(id: string): string {
  return routePathForId(id)
    .replace(/^\/docs\//, '')
    .replace(/\/$/, '');
}

export function hrefForId(id: string): string {
  return href(routePathForId(id));
}

export function labelForId(id: string, fallback?: string): string {
  return NAV_LABELS[cleanId(id)] ?? fallback ?? cleanId(id);
}

export interface DocEntryLike {
  id: string;
  data: {
    title: string;
    description?: string;
    section: string;
    order?: number;
    sourcePath: string;
    minutesRead?: number;
  };
}

export function orderedDocs<T extends DocEntryLike>(entries: T[]): T[] {
  const sectionRank = new Map(SECTIONS.map((section, index) => [section.id, index]));
  return [...entries].sort((a, b) => {
    const rankA = sectionRank.get(a.data.section) ?? 99;
    const rankB = sectionRank.get(b.data.section) ?? 99;
    if (rankA !== rankB) return rankA - rankB;
    const orderA = a.data.order ?? 50;
    const orderB = b.data.order ?? 50;
    if (orderA !== orderB) return orderA - orderB;
    return a.data.title.localeCompare(b.data.title);
  });
}
