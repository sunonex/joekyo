import { readFileSync } from 'node:fs';
import { glob, type Loader } from 'astro/loaders';

/** 本文の最初の行が「# 見出し」なら、記号を除いた文字を返す */
function heading(source: string) {
  const body = source.replace(/^﻿?---\r?\n[\s\S]*?\r?\n---/, '').trimStart();
  return body
    .match(/^# +(.+)/)?.[1]
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*]/g, '')
    .trim();
}

/**
 * front matter に書かれていない項目を補って記事を読み込む。
 * 日付と slug はファイル名（年-月-日-slug.md）から、題名は本文の最初の見出しから取る
 */
export function postLoader(base: string): Loader {
  const files = glob({
    base,
    pattern: '*.md',
    // 既定では slug が ID になり、同じ slug の記事が上書きされるのでファイル名を使う
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  });
  return {
    name: 'posts',
    load: (context) =>
      files.load({
        ...context,
        parseData: (entry) => {
          const [, date, slug] = entry.id.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/) ?? [];
          const title = entry.filePath ? heading(readFileSync(entry.filePath, 'utf8')) : undefined;
          const defaults = {
            ...(title && { title }),
            ...(date && { date: `${date}T00:00:00+09:00`, slug }),
          };
          return context.parseData({ ...entry, data: { ...defaults, ...entry.data } });
        },
      }),
  };
}
