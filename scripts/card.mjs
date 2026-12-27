// md の「URL だけの行」を、リンクのカードに書き換える。
//   npm run card -- content/post/2026-12-14-slug.md
// ビルドのたびに取りに行くと、相手のサイト次第で結果が変わるので、md に書き込んで残す。
// 取得できなかった URL は、そのまま残して知らせる。
import { readFileSync, writeFileSync } from 'node:fs';
import { decode } from '../src/lib/entities.mjs';

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const clean = (s = '') => decode(s).replace(/\s+/g, ' ').trim();

/** <meta property="og:title" content="…"> のような指定の値。属性の順番は問わない */
function meta(html, name) {
  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const attrs = Object.fromEntries(
      [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3]]),
    );
    if ((attrs.property ?? attrs.name) === name) return clean(attrs.content);
  }
  return '';
}

async function card(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-card/1.0)', 'Accept-Language': 'ja' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!response.headers.get('content-type')?.includes('html')) throw new Error('ページではない');

  // Shift_JIS などの古いページもあるので、指定された文字コードで読む
  const bytes = await response.arrayBuffer();
  const charset = `${response.headers.get('content-type')} ${new TextDecoder('latin1').decode(bytes.slice(0, 4096))}`.match(
    /charset\s*=\s*["']?([\w-]+)/i,
  )?.[1];
  const html = new TextDecoder(charset ?? 'utf-8').decode(bytes);

  const host = new URL(url).hostname.replace(/^www\./, '');
  const amazon = /(^|\.)(amazon\.co\.jp|amazon\.com|amzn\.to|amzn\.asia)$/.test(host);
  let title = meta(html, 'og:title') || clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
  // Amazon は題名の前後に、サイト名と分類が付く
  if (amazon) title = title.replace(/^Amazon(\.co\.jp|\.com)?\s*[|｜:：]\s*/i, '').split(/ [|｜] |\s*[:：]\s*(?=[^:：]*$)/)[0];
  // 自動のアクセスを断るページは、題名がサイト名だけになる
  if (!title || /^amazon(\.co\.jp|\.com)?$/i.test(title)) throw new Error('題名が取れない');

  // Amazon は og:image がないので、商品画像の指定も見る
  const image = meta(html, 'og:image') || (amazon ? (html.match(/data-old-hires="(https:[^"]+)"/)?.[1] ?? '') : '').replace(/\._[\w,]+_\./, '._SL300_.'); // 表示に足りる大きさにする
  if (amazon && image) {
    return `<div class="link-card product"><a href="${escape(url)}"><img src="${escape(image)}" alt=""><strong>${escape(title)}</strong><small>Amazon</small></a></div>`;
  }
  const description = meta(html, 'og:description') || meta(html, 'description');
  const span = description ? `<span>${escape(description.slice(0, 120))}</span>` : '';
  return `<div class="link-card"><a href="${escape(url)}"><strong>${escape(title)}</strong>${span}<small>${host}</small></a></div>`;
}

const files = process.argv.slice(2);
if (!files.length) {
  console.log('使い方: npm run card -- content/post/ファイル名.md');
  process.exit(1);
}

let failed = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const output = [];
  // front matter とコードブロックの中は変えない
  let inHead = lines[0] === '---';
  let fence = '';
  for (const [i, line] of lines.entries()) {
    if (inHead) {
      if (i > 0 && line === '---') inHead = false;
      output.push(line);
      continue;
    }
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (mark && !fence) fence = mark;
    else if (mark?.startsWith(fence)) fence = '';

    const url = !fence && line.match(/^<?(https?:\/\/[^\s<>]+?)>?\s*$/)?.[1];
    if (!url) {
      output.push(line);
      continue;
    }
    try {
      const html = await card(url);
      // カードの前後は空行にする（ないと後ろの Markdown が崩れる）
      if (output.at(-1)?.trim()) output.push('');
      output.push(html);
      if (lines[i + 1]?.trim()) output.push('');
      console.log(`カードにした: ${url}`);
    } catch (error) {
      failed++;
      output.push(line);
      console.log(`そのまま残した: ${url}（${error.message}）`);
    }
  }
  writeFileSync(file, output.join('\n'));
}
if (failed) process.exit(1);
