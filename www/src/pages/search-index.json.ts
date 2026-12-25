import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SECTIONS, SECTION_BY_ID, hrefForId } from '../lib/docs';
import {
  matrixHubHref,
  profileHref,
  profileLabel,
  profileTypeLabel,
  toolHref,
  type ToolsData,
} from '../lib/tools';
import toolsJson from '../data/tools.json';

function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface SearchItem {
  title: string;
  description: string;
  section: string;
  sectionLabel: string;
  href: string;
  text: string;
  order: number;
  sectionOrder: number;
}

export const GET: APIRoute = async () => {
  const docs = await getCollection('docs');
  const tools = toolsJson as ToolsData;
  const sectionOrderMap = new Map(SECTIONS.map((section, index) => [section.id, index]));
  const conformanceOrder = sectionOrderMap.get('conformance') ?? 99;

  const docItems: SearchItem[] = docs.map((entry) => ({
    title: entry.data.title,
    description: entry.data.description,
    section: entry.data.section,
    sectionLabel: SECTION_BY_ID[entry.data.section]?.label ?? entry.data.section,
    href: hrefForId(entry.id),
    text: plainText(entry.body ?? '').slice(0, 8000),
    order: entry.data.order ?? 50,
    sectionOrder: sectionOrderMap.get(entry.data.section) ?? 99,
  }));

  const toolIndex = new Map<
    string,
    {
      name: string;
      tier: string;
      kind: string;
      capability: string | null;
      profileIds: string[];
    }
  >();
  for (const profile of tools.profiles) {
    for (const tool of profile.tools) {
      const existing = toolIndex.get(tool.tool);
      if (existing) {
        existing.profileIds.push(profile.id);
      } else {
        toolIndex.set(tool.tool, {
          name: tool.tool,
          tier: tool.tier,
          kind: tool.kind,
          capability: tool.capability ?? null,
          profileIds: [profile.id],
        });
      }
    }
  }

  const hubText = [
    'tool conformance matrix canonical tools registry profiles extensions',
    tools.profiles.map((profile) => `${profileLabel(profile.id)} ${profile.id}`).join(' '),
    [...toolIndex.keys()].join(' '),
  ].join(' ');

  const toolItems: SearchItem[] = [
    {
      title: 'Tool conformance matrix',
      description:
        'Browse canonical tools as cards by profile or extension, with a dedicated page for each tool.',
      section: 'conformance',
      sectionLabel: 'Conformance',
      href: matrixHubHref(),
      text: hubText.slice(0, 8000),
      order: 3,
      sectionOrder: conformanceOrder,
    },
    ...tools.profiles.map<SearchItem>((profile) => ({
      title: `${profileLabel(profile.id)} tools`,
      description: `${profileTypeLabel(profile.type)} ${profile.id} — ${profile.tools.length} canonical tools${profile.tools.length === 1 ? '' : 's'}.`,
      section: 'conformance',
      sectionLabel: 'Conformance',
      href: profileHref(profile.id),
      text: [
        profile.id,
        profileTypeLabel(profile.type),
        ...(profile.capabilities ?? []),
        ...profile.tools.map((tool) => `${tool.tool} ${tool.tier} ${tool.kind} ${tool.capability ?? ''}`),
      ]
        .join(' ')
        .slice(0, 4000),
      order: 10,
      sectionOrder: conformanceOrder,
    })),
    ...[...toolIndex.values()].map<SearchItem>((entry) => {
      const owner = entry.profileIds[0] ?? tools.profiles[0]?.id ?? '';
      const aliases = tools.aliasesByCanonical[entry.name] ?? [];
      const labels = entry.profileIds.map((id) => profileLabel(id));
      return {
        title: entry.name,
        description: `${entry.tier} ${entry.kind} tool${entry.capability ? ` · capability ${entry.capability}` : ''} · ${labels.join(', ')}`,
        section: 'conformance',
        sectionLabel: 'Conformance',
        href: toolHref(owner, entry.name),
        text: [
          entry.name,
          entry.capability ?? '',
          entry.tier,
          entry.kind,
          ...labels,
          ...entry.profileIds,
          ...aliases.flatMap((alias) => [alias.alias, alias.match, alias.note]),
        ]
          .join(' ')
          .slice(0, 2000),
        order: 20,
        sectionOrder: conformanceOrder,
      };
    }),
  ];

  const items = [...docItems, ...toolItems]
    .sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order)
    .map(({ order: _order, sectionOrder: _sectionOrder, ...item }) => item);

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
