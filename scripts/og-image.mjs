// 共有用の画像（1200×630）を、ページのロゴと同じフォントと色で撮り直す。
//   npm run og-image
// パソコンに入っている Chrome か Edge を使う（WSL からは Windows の Edge も使える）。
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { shareImage, siteName } from '../src/lib/site.mjs';

const browser = [
  process.env.BROWSER_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
].find((path) => path && existsSync(path));
if (!browser) throw new Error('Chrome か Edge が見つからない。BROWSER_PATH で場所を指定する');

// 文字の色は、ページのスタイル（明るい画面）から取る
const css = readFileSync('src/styles/global.css', 'utf8');
const color = (name) => css.match(new RegExp(`--${name}:\\s*light-dark\\((#[0-9a-f]+)`, 'i'))[1];
const font = readFileSync('public/fonts/playfair-logo.woff2').toString('base64');
const name = siteName.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

const work = mkdtempSync(join(tmpdir(), 'og-image-'));
const page = join(work, 'logo.html');
writeFileSync(
  page,
  `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Logo; src: url(data:font/woff2;base64,${font}); }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${color('bg')}; }
body { display: flex; align-items: center; justify-content: center; }
p { margin: 0; font: 168px/1.2 Logo, Georgia, serif; color: ${color('text')}; white-space: nowrap; }
</style><p>${name}</p>`,
);

// Windows のブラウザには、Windows の形の場所を渡す
const windows = browser.endsWith('.exe');
const native = (path) => (windows ? execFileSync('wslpath', ['-w', path], { encoding: 'utf8' }).trim() : path);
const output = resolve(`public${shareImage}`);
const before = existsSync(output) ? statSync(output).mtimeMs : 0;
try {
  execFileSync(
    browser,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      `--screenshot=${native(output)}`,
      windows ? `file:${native(page).replaceAll('\\', '/')}` : pathToFileURL(page).href,
    ],
    { stdio: 'pipe', timeout: 60000 },
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
if (!existsSync(output) || statSync(output).mtimeMs === before) throw new Error('画像が作られなかった');
console.log(`作成した: public${shareImage}`);
