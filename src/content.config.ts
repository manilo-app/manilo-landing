import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { GUIDE_TOPICS } from './data/guides';

const noEmDash = (s: string) => !s.includes('\u2014');

const title = z
  .string()
  .max(60)
  .refine((s) => !/[:|\u2013\u2014]/.test(s), 'title has no colon, brand suffix or dash');

const description = z.string().min(70).max(160).refine(noEmDash, 'no em dashes');

const faqAnswer = z
  .string()
  .refine(noEmDash, 'no em dashes')
  .refine((a) => {
    const links = [...a.matchAll(/\]\(([^)\s]+)\)/g)];
    return links.length === 1 && /^\/help\/[a-z0-9-]+$/.test(links[0][1]);
  }, 'an FAQ answer carries exactly one markdown link, to /help/<slug>');

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title,
    description,
    updated: z.coerce.date(),
    topics: z.array(z.enum(GUIDE_TOPICS)).min(1).max(3),
    plan: z.enum(['free', 'cloud', 'free-cloud']),
    faq: z
      .array(z.object({ q: z.string().refine(noEmDash, 'no em dashes'), a: faqAnswer }))
      .min(1)
      .max(3)
      .optional(),
  }),
});

const help = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/help' }),
  schema: z.object({
    title,
    description,
    updated: z.coerce.date(),
    section: z.enum(['connect', 'import', 'plans', 'privacy', 'capture']),
  }),
});

export const collections = { guides, help };
