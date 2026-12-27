// ビルド結果 (dist/) を md と照合する。Astro の変換処理は使わずに調べる。
//   - 公開する記事のページがあり、本文・タイトル・日付・タグが載っている
//   - 下書きが出力されていない
//   - 公開する記事が一覧ページから辿れる
//   - サイト内のリンクと画像が切れていない
//   - JavaScript は、全ページの画面の切り替えと Google Analytics のほかには検索ページだけ
//   - 公開する全記事が検索の索引に入っている
//   - 公開する全記事がサイトマップに載り、載っている URL のページがある
//   - 404 ページがある
//   - 記事内の外部リンクは新しいタブで開く
//   - 外部の CSS、フォント、スクリプトを読み込んでいない
//   - 依存パッケージのバージョンが固定されている
//   - md のリンクのカードの直後が空行になっている
//   - 記事ページに、共有したときの題名と画像の指定がある
//   - 記事ページとトップページに、構造化データ (JSON-LD) がある
//   - RSS に新しい記事が 20 件載っていて、そのページがある
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { decode } from '../src/lib/entities.mjs';
import { basePath, ownOrigin, siteUrl } from '../src/lib/site.mjs';

const problems = [];
const report = (where, message) => problems.push(`${where}: ${message}`);

/** URL のパスから basePath を除いた、dist/ の中のパス。basePath の外なら null */
const inDist = (path) => (path.startsWith(`${basePath}/`) ? path.slice(basePath.length) : null);

const stripTags = (s) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-zA-Z][^>]*>/g, '');
// 空白や記号の違いを無視し、文字と数字だけを比べる
const letters = (s) => decode(s).normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');

/** サイトの URL が指すページの、dist/ の中の場所 */
const pageOf = (url) => `${decodeURIComponent(inDist(new URL(decode(url), siteUrl).pathname) ?? url).slice(1)}index.html`;

/** dist/ のファイルを読み、pattern の括弧の部分に当たる URL を、ページの場所にして返す */
const pagesIn = (file, pattern) => [...readFileSync(join('dist', file), 'utf8').matchAll(pattern)].map((m) => pageOf(m[1]));

/** md の本文を、ページに順に現れるはずの文字列の並びにする */
function expectedChunks(body) {
  const chunks = [];
  // 奇数番目はコードブロック。中の < > はタグではないのでそのまま比べる
  body.split(/^[ \t]*(?:```|~~~).*$/m).forEach((part, i) => {
    let text = part;
    if (i % 2 === 0) {
      // インラインコードの中の < > はタグではないので、先に文字参照にしておく
      const code = part.replace(/(`+)(.+?)\1/g, (_, __, c) => c.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
      text = stripTags(code)
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // 画像
        .replace(/\]\((?:[^()]|\([^()]*\))*\)/g, ']') // リンク先
        .replace(/^\s*\[[^\]^]+\]:\s.*$/gm, '') // 参照リンクの定義
        .replace(/^\s*(?:(?:>|[-*+])\s+)*\d+[.)]\s/gm, ''); // 番号付きリストの番号
    }
    chunks.push(...text.split('\n').map(letters).filter(Boolean));
  });
  return chunks;
}

const jsonLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
/** ページの構造化データ。1つだけあって、JSON として読めなければ空 */
function structured(html) {
  const found = [...html.matchAll(jsonLd)];
  try {
    return found.length === 1 ? JSON.parse(found[0][1]) : {};
  } catch {
    return {};
  }
}

const htmlFiles = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const posts = readdirSync('content/post').filter((f) => f.endsWith('.md'));
const expectedPages = new Set();
let published = 0;

for (const file of posts) {
  const raw = readFileSync(join('content/post', file), 'utf8').replace(/\r\n/g, '\n');
  const [, head = '', source] = raw.match(/^(?:---\n([\s\S]*?)\n---\n?)?([\s\S]*)$/);
  const written = parse(head) ?? {};
  // 書かれていない項目は、ファイル名と本文の最初の見出しから補う
  const [, fileDate, fileSlug] = file.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/) ?? [];
  const heading = source.match(/^\s*# +(.+)/)?.[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim();
  const meta = { date: fileDate, slug: fileSlug, title: heading, tags: [], ...written };
  // 題名と同じ見出しは、本文には出ない
  const body = heading === meta.title ? source.replace(/^\s*# .*/, '') : source;
  const date = String(meta.date).slice(0, 10);
  const page = `blog/${date.replaceAll('-', '/')}/${String(meta.slug).toLowerCase()}/index.html`;

  if (meta.draft) {
    if (existsSync(join('dist', page))) report(file, '下書きが出力されている');
    continue;
  }
  published++;
  if (expectedPages.has(page)) report(file, `URL が他の記事と重複している: ${page}`);
  expectedPages.add(page);
  if (!existsSync(join('dist', page))) {
    report(file, `ページがない: ${page}`);
    continue;
  }

  const html = readFileSync(join('dist', page), 'utf8');
  const title = decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  if (title.trim() !== meta.title.trim()) report(file, `タイトルが違う: ${title}`);
  const og = (name) => decode(html.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1] ?? '');
  if (og('title').trim() !== meta.title.trim()) report(file, '共有の題名が違う');
  if (!og('image') || !existsSync(join('dist', inDist(new URL(og('image')).pathname) ?? 'missing'))) report(file, '共有の画像がない');
  const data = structured(html);
  if (data['@type'] !== 'BlogPosting' || data.headline?.trim() !== meta.title.trim() || !String(data.datePublished).startsWith(date)) {
    report(file, '構造化データがないか、題名か日付が違う');
  }
  const info = html.match(/<p class="post-info"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
  if (!info.includes(`>${date}<`)) report(file, '日付がない');
  const shownTags = [...info.matchAll(/<a class="tag"[^>]*>([^<]*)<\/a>/g)].map((m) => decode(m[1]));
  if (JSON.stringify(shownTags) !== JSON.stringify(meta.tags)) report(file, 'タグが違う');

  const article = html.match(/<div class="post-body"[^>]*>([\s\S]*)<\/div>\s*<footer class="post-end"/)?.[1] ?? '';
  const sameTab = [...article.matchAll(/<a\s[^>]*>/g)].find(
    ([tag]) => new RegExp(`\\shref="(?!${ownOrigin})https?://`, 'i').test(tag) && !tag.includes('target="_blank"'),
  );
  if (sameTab) report(file, `外部リンクが同じタブで開く: ${sameTab[0].slice(0, 80)}`);
  const text = letters(stripTags(article));
  let from = 0;
  for (const chunk of expectedChunks(body)) {
    const at = text.indexOf(chunk, from);
    if (at < 0) {
      report(file, `本文がない: ${chunk.slice(0, 40)}`);
      break;
    }
    from = at + chunk.length;
  }
}

const listPages = htmlFiles.filter((f) => f === 'index.html' || /^page[\\/]/.test(f));
const listed = new Set(listPages.flatMap((f) => pagesIn(f, new RegExp(`href="(${basePath}/blog/[^"]+/)"`, 'g'))));
for (const page of expectedPages) if (!listed.has(page)) report(page, '一覧ページから辿れない');

for (const file of htmlFiles) {
  const html = readFileSync(join('dist', file), 'utf8');
  const analytics = /<script data-analytics>[\s\S]*?<\/script>/g;
  if (html.match(analytics)?.length !== 1) report(file, 'Google Analytics が1つではない');
  const theme = /<script data-theme-toggle>[\s\S]*?<\/script>/g;
  if (html.match(theme)?.length !== 1) report(file, '画面の切り替えが1つではない');
  if (file.replace('\\', '/') === 'search/index.html') continue;
  if (/<script\b/i.test(html.replace(analytics, '').replace(theme, '').replace(jsonLd, ''))) report(file, 'script タグがある');
}

const indexed = new Set(JSON.parse(readFileSync('dist/search.json', 'utf8')).map((entry) => pageOf(entry.url)));
for (const page of expectedPages) if (!indexed.has(page)) report(page, '検索の索引にない');
if (indexed.size !== expectedPages.size) report('search.json', `件数が違う: ${indexed.size}`);

if (structured(readFileSync('dist/index.html', 'utf8'))['@type'] !== 'WebSite') report('index.html', '構造化データがない');

if (!existsSync('dist/404.html')) report('404.html', 'ない');

const sitemap = new Set(pagesIn('sitemap.xml', /<loc>([^<]*)<\/loc>/g));
for (const page of expectedPages) if (!sitemap.has(page)) report(page, 'サイトマップにない');
for (const page of sitemap) if (!existsSync(join('dist', page))) report('sitemap.xml', `ページがない: ${page}`);

const feed = pagesIn('index.xml', /<guid>([^<]*)<\/guid>/g);
if (feed.length !== Math.min(published, 20)) report('index.xml', `件数が違う: ${feed.length}`);
for (const page of feed) if (!expectedPages.has(page)) report('index.xml', `公開記事ではない: ${page}`);

// 軽さを保つための決まり（CSS は HTML に埋め込まれる）
for (const file of htmlFiles) {
  const html = readFileSync(join('dist', file), 'utf8');
  const external =
    /<link\b[^>]*rel="(?:stylesheet|preconnect|preload)"[^>]*href="(?:https?:)?\/\//i.test(html) ||
    /<script\b[^>]*src="(?:https?:)?\/\//i.test(html) ||
    [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].some((m) => /(?:url\(|@import)\s*["']?(?:https?:)?\/\//i.test(m[1]));
  if (external) report(file, '外部の CSS、フォント、スクリプトを読み込んでいる');
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) report('package.json', `バージョンが固定されていない: ${name} ${version}`);
}

for (const file of posts) {
  const lines = readFileSync(join('content/post', file), 'utf8').split(/\r?\n/);
  // 直後に本文を続けると、Markdown が記号のまま表示される。カードは複数行のこともある
  lines.forEach((line, i) => {
    if (!line.startsWith('<div class="link-card')) return;
    const end = lines.findIndex((l, j) => j >= i && l.includes('</div>'));
    const next = lines[end + 1];
    if (end >= 0 && next?.trim() && !next.startsWith('<')) report(file, `リンクのカードの直後に空行がない: ${end + 1}行目`);
  });
}

const broken = new Map();
for (const file of htmlFiles) {
  const html = readFileSync(join('dist', file), 'utf8');
  for (const [, ref] of html.matchAll(/<(?:a|img|link|script|source|iframe)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    const local = decode(ref).match(new RegExp(`^(?:${ownOrigin}|(?=/(?!/)))([^?#]*)`));
    if (!local) continue;
    // `/` 始まりのパスは basePath の下でないと、公開先で切れる。本来のドメインで書いたリンクには basePath がない
    const path = ref.startsWith('/') ? inDist(local[1]) : local[1] || '/';
    if (path === null) {
      broken.set(ref, [...(broken.get(ref) ?? []), file]);
      continue;
    }
    let target = join('dist', decodeURIComponent(path));
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) broken.set(ref, [...(broken.get(ref) ?? []), file]);
  }
}
for (const [ref, files] of broken) report(files[0], `リンク切れ: ${ref}（${files.length}か所）`);

console.log(`公開記事 ${published} / HTML ${htmlFiles.length} / 問題 ${problems.length}`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
