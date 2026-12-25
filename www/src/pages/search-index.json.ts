import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SECTIONS, SECTION_BY_ID, hrefForId } from '../lib/docs';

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

export const GET: APIRoute = async () => {
  const docs = await getCollection('docs');
  const sectionOrder = new Map(SECTIONS.map((section, index) => [section.id, index]));

  const items = docs
    .map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      section: entry.data.section,
      sectionLabel: SECTION_BY_ID[entry.data.section]?.label ?? entry.data.section,
      href: hrefForId(entry.id),
      text: plainText(entry.body ?? '').slice(0, 8000),
      order: entry.data.order ?? 50,
      sectionOrder: sectionOrder.get(entry.data.section) ?? 99,
    }))
    .sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order)
    .map(({ order: _order, sectionOrder: _sectionOrder, ...item }) => item);

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
