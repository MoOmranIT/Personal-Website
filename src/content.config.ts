import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const imageVariant = z.object({
  src: z.string(),
  width: z.number().int().positive()
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    lang: z.enum(['en', 'ar']),
    translationKey: z.string(),
    excerpt: z.string(),
    seoTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    category: z.string(),
    publishedAt: z.coerce.date(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageTitle: z.string().optional(),
    imageDescription: z.string().optional(),
    imageObjectPosition: z.string().optional(),
    imageWidth: z.number().int().positive().optional(),
    imageHeight: z.number().int().positive().optional(),
    imageVariants: z.array(imageVariant).optional(),
    showHeroImage: z.boolean().optional().default(true),
    featured: z.boolean().default(false),
    featuredOrder: z.number().int().positive().optional(),
    draft: z.boolean().default(false)
  })
});

export const collections = { blog };
