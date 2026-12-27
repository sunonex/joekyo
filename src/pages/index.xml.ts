import type { APIRoute } from 'astro';
import { getPosts, url } from '../lib/posts';
import { siteDescription, siteName, withBase } from '../lib/site.mjs';
import { escapeXml, xmlResponse } from '../lib/xml';

// 載せる件数（新しい順）
const limit = 20;

/** RSS リーダーにはサイトのスタイルがないので、崩れる部分を置き換える */
const forReader = (html: string) =>
  html
    // 埋め込みの動画は消されることがあるので、リンクにする
    .replace(
      /<iframe\b[^>]*?src="https:\/\/www\.youtube\.com\/embed\/([\w-]+)[^"]*"[^>]*><\/iframe>/g,
      '<a href="https://www.youtube.com/watch?v=$1">YouTube で動画を見る</a>',
    )
    // リンクのカードは、画像、タイトル、説明の後で改行する
    .replace(/<div class="link-card[\s\S]*?<\/div>/g, (card) => card.replace(/<img [^>]*>|<\/strong>|<\/span>/g, '$&<br>'));

/** RSS。URL は移行前と同じ /index.xml なので、購読している人はそのまま読める */
export const GET: APIRoute = async ({ site }) => {
  const posts = (await getPosts()).slice(0, limit);
  const absolute = (path: string, base: string | URL = site!) => new URL(path, base).href;
  const rfc822 = (date: string) => new Date(date).toUTCString();

  const items = posts.map((post) => {
    const link = absolute(url(post));
    // RSS リーダーでも画像やリンクが切れないように、本文の中の URL を https:// からの形にする
    const body = forReader(post.rendered?.html ?? '').replace(
      / (href|src)="([^"]*)"/g,
      (all, name: string, value: string) =>
        /^[a-z][a-z0-9+.-]*:/i.test(value) ? all : ` ${name}="${absolute(value, link)}"`,
    );
    return `<item>
<title>${escapeXml(post.data.title)}</title>
<link>${link}</link>
<guid>${link}</guid>
<pubDate>${rfc822(post.data.date)}</pubDate>
<description>${escapeXml(body)}</description>
</item>`;
  });

  return xmlResponse(`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${siteName}</title>
<link>${absolute(withBase('/'))}</link>
<description>${siteDescription}</description>
<language>ja</language>
<lastBuildDate>${rfc822(posts[0].data.date)}</lastBuildDate>
<atom:link href="${absolute(withBase('/index.xml'))}" rel="self" type="application/rss+xml" />
${items.join('\n')}
</channel>
</rss>`);
};
