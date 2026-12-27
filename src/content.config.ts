import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { postLoader } from './lib/loader';

const posts = defineCollection({
  loader: postLoader('./content/post'),
  // front matter の決まり。違反するとビルドが失敗する
  schema: z.strictObject({
    title: z.string().min(1),
    slug: z.string().regex(/^[A-Za-z0-9._-]+$/),
    // 例: 2018-07-27T20:57:35+09:00（+0900 と書いた記事は、+09:00 にそろえる）
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:?\d{2})$/)
      .transform((date) => date.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')),
    tags: z.array(z.string().min(1)).default([]),
    toc: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
