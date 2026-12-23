import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Yazılar: src/content/posts/en/*.md ve src/content/posts/tr/*.md
// Aynı dosya adı = aynı yazının çevirisi.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    category: z.enum(['travel', 'notes']),
    // Gezi haritasındaki nokta. Yoksa yazı haritada görünmez.
    location: z.object({ name: z.string(), lat: z.number(), lng: z.number() }).optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
