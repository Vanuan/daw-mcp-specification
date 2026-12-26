import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

export interface SpecTocItem {
  id: string;
  label: string;
  depth: number;
}

export interface SpecCardBlock {
  id: string;
  headingHtml: string;
  bodyHtml: string;
  tool?: string;
}

export interface SpecSectionBlock {
  id: string;
  headingHtml: string;
  introHtml: string;
  cards: SpecCardBlock[];
}

export interface SpecDocument {
  introHtml: string;
  sections: SpecSectionBlock[];
  toc: SpecTocItem[];
}

interface RawBlock {
  heading: string;
  lines: string[];
}

function stripFrontmatter(markdown: string) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

function isFence(line: string) {
  return /^\s*(```|~~~)/.test(line);
}

function splitByHeading(lines: string[], level: number) {
  const marker = `${'#'.repeat(level)} `;
  const preface: string[] = [];
  const blocks: RawBlock[] = [];
  let current: RawBlock | null = null;
  let inFence = false;

  for (const line of lines) {
    if (isFence(line)) inFence = !inFence;
    if (!inFence && line.startsWith(marker)) {
      current = { heading: line, lines: [] };
      blocks.push(current);
      continue;
    }
    if (current) current.lines.push(line);
    else preface.push(line);
  }

  return { preface, blocks };
}

function toolFromHeading(heading: string) {
  const match = heading.match(/^###\s+(?:\d+(?:\.\d+)*\.?\s+)?`([^`]+)`/);
  return match?.[1];
}

async function createProcessor() {
  return createMarkdownProcessor({
    syntaxHighlight: 'shiki',
    shikiConfig: { theme: 'github-dark-default', wrap: true },
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'prepend',
          properties: {
            className: ['heading-anchor'],
            ariaLabel: 'Permalink to this heading',
            tabIndex: -1,
          },
          content: {
            type: 'element',
            tagName: 'span',
            properties: { className: ['anchor-glyph'], ariaHidden: 'true' },
            children: [],
          },
        },
      ],
    ] as never,
  });
}

/**
 * Splits a specification markdown document into a preface and H2/H3 card
 * groups, rendering each heading/body with the same rehype plugins as the
 * content collection.
 */
export async function renderSpecDocument(body: string): Promise<SpecDocument> {
  const processor = await createProcessor();

  const renderHeading = async (line: string) => {
    const result = await processor.render(`${line}\n`);
    const heading = result.metadata.headings[0];
    return {
      html: result.code.trim(),
      toc: heading
        ? { id: heading.slug, label: heading.text, depth: heading.depth }
        : null,
    };
  };

  const renderBody = async (lines: string[]) => {
    const text = lines.join('\n').trim();
    if (!text) return '';
    const result = await processor.render(`${text}\n`);
    return result.code;
  };

  const lines = stripFrontmatter(body).split(/\r?\n/);
  const split = splitByHeading(lines, 2);
  const toc: SpecTocItem[] = [];
  const sections: SpecSectionBlock[] = [];
  const introHtml = await renderBody(split.preface);

  for (const h2 of split.blocks) {
    const h2Render = await renderHeading(h2.heading);
    if (h2Render.toc) toc.push(h2Render.toc);

    const h3Split = splitByHeading(h2.lines, 3);
    const cards: SpecCardBlock[] = [];

    if (h3Split.blocks.length > 0) {
      const sectionIntroHtml = await renderBody(h3Split.preface);
      for (const h3 of h3Split.blocks) {
        const h3Render = await renderHeading(h3.heading);
        if (h3Render.toc) toc.push(h3Render.toc);
        cards.push({
          id: h3Render.toc?.id ?? '',
          headingHtml: h3Render.html,
          bodyHtml: await renderBody(h3.lines),
          tool: toolFromHeading(h3.heading),
        });
      }
      sections.push({
        id: h2Render.toc?.id ?? '',
        headingHtml: h2Render.html,
        introHtml: sectionIntroHtml,
        cards,
      });
    } else {
      sections.push({
        id: h2Render.toc?.id ?? '',
        headingHtml: h2Render.html,
        introHtml: '',
        cards: [
          {
            id: h2Render.toc?.id ?? '',
            headingHtml: '',
            bodyHtml: await renderBody(h2.lines),
          },
        ],
      });
    }
  }

  return { introHtml, sections, toc };
}
