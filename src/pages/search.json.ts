import { day, getPosts, url } from '../lib/posts';
import { plain } from '../lib/text';

/** 検索ページが読み込む、全記事の索引 */
export async function GET() {
  const posts = await getPosts();
  return Response.json(
    posts.map((post) => ({
      url: url(post),
      date: day(post),
      title: post.data.title,
      tags: post.data.tags.join(' '),
      text: plain(post.rendered?.html ?? ''),
    })),
  );
}
