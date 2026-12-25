import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://vanuan.github.io',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  redirects: {
    '/docs': '/docs/overview/',
  },
  integrations: [sitemap()],
  markdown: {
    processor: unified({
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
      ],
    }),
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: true,
    },
  },
  vite: {
    server: {
      fs: {
        allow: ['..'],
      },
    },
  },
});
