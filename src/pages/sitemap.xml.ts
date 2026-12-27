import type { APIRoute } from 'astro';
import { getPosts, getTags, tagUrl, url } from '../lib/posts';
import { withBase } from '../lib/site.mjs';
import { escapeXml, xmlResponse } from '../lib/xml';

/** 検索エンジンに知らせるページの一覧。ページ送り、検索、404 は載せない */
export const GET: APIRoute = async ({ site }) => {
  // 日本語のタグは new URL() が % 形式に変える
  const entry = (path: string, lastmod?: string) => {
    const loc = escapeXml(new URL(path, site).href);
    return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  };
  const entries = [
    entry(withBase('/')),
    ...(await getPosts()).map((post) => entry(url(post), post.data.date)),
    entry(withBase('/archive/')),
    entry(withBase('/tags/')),
    ...[...(await getTags()).keys()].map((tag) => entry(tagUrl(tag))),
  ];

  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>`);
};
