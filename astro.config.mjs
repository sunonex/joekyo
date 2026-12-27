import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { basePath, siteOrigin } from './src/lib/site.mjs';

export default defineConfig({
  site: siteOrigin,
  base: basePath || '/',
  // 'always' にすると、開発サーバーが末尾の / のない URL に Astro 標準の 404 を出す。公開先の動きに合わせて 'ignore' にする
  trailingSlash: 'ignore',
  // 開発中の画面下に出るツールバーは使わない
  devToolbar: { enabled: false },
  build: {
    // CSS は HTML に埋め込み、読み込みの待ち時間をなくす
    inlineStylesheets: 'always',
  },
  markdown: {
    // 引用符などの自動変換はしない（本文を md のとおりに出力する）
    processor: satteri({ features: { smartPunctuation: false } }),
  },
});
