import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const docs = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/docs',
    // Astro 7 slugifies entry ids by default, which lowercases README.md.
    // Preserve repository paths so links and routes match the spec source tree.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    section: z.string(),
    sourcePath: z.string(),
    order: z.number().default(50),
    minutesRead: z.number().default(1),
  }),
});

export const collections = { docs };
