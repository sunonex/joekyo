import { getCollection, type CollectionEntry } from 'astro:content';
import { dropTitleHeading, rebase } from './html';
import { withBase } from './site.mjs';

export type Post = CollectionEntry<'posts'>;

/** 公開する記事を新しい順に返す */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  for (const { rendered, data } of posts) {
    if (rendered) rendered.html = rebase(dropTitleHeading(rendered.html, data.title));
  }
  return posts.sort((a, b) => Date.parse(b.data.date) - Date.parse(a.data.date));
}

/** タグごとの記事。タグは、新しい記事で使われている順に並ぶ */
export async function getTags(): Promise<Map<string, Post[]>> {
  const tags = new Map<string, Post[]>();
  for (const post of await getPosts()) {
    for (const tag of new Set(post.data.tags)) tags.set(tag, [...(tags.get(tag) ?? []), post]);
  }
  return tags;
}

/** 記事に書かれた日付（2018-07-27）。タイムゾーンの変換はしない */
export const day = (post: Post) => post.data.date.slice(0, 10);

/** URL のうち /blog/ より後ろ（2018/07/27/logfile） */
// slug に大文字があっても、URL は小文字にする（移行前の URL と同じ）
export const path = (post: Post) => `${day(post).replaceAll('-', '/')}/${post.data.slug.toLowerCase()}`;

export const url = (post: Post) => withBase(`/blog/${path(post)}/`);

export const tagUrl = (tag: string) => withBase(`/tags/${tag.toLowerCase()}/`);

/** タグが多く重なる記事を選ぶ。同じ数なら新しい記事を優先する */
export function related(post: Post, posts: Post[], limit = 5): Post[] {
  const score = (other: Post) => other.data.tags.filter((tag) => post.data.tags.includes(tag)).length;
  return posts
    .filter((other) => other.id !== post.id && score(other) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}
