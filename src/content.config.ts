import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const insights = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insights" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    excerpt: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.object({
      name: z.string(),
      role: z.string(),
    }),
    category: z.string(),
    seriesNote: z.string().optional(),
    tags: z.array(z.string()).default([]),
    readingTime: z.number().int().positive(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    ogImage: z.string().optional(),
    heroImage: z.string().optional(),
    heroImageAlt: z.string().optional(),
    audio: z.object({
      src: z.string(),
      durationMinutes: z.number().int().positive().optional(),
      mimeType: z.string().default("audio/mpeg"),
    }).optional(),
  }),
});

export const collections = { insights };
