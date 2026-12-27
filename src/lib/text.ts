import { decode } from './entities.mjs';
import type { Post } from './posts';

/** HTML から、文字だけを取り出す */
export const plain = (html: string) =>
  decode(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** 共有したときや検索結果に出る説明文。本文の冒頭を使い、リンクのカードは飛ばす */
export function excerpt(post: Post, length = 100): string {
  const html = (post.rendered?.html ?? '')
    .replace(/<div class="link-card[\s\S]*?<\/div>/g, '')
    // 文の途中のタグで空白が入らないようにする
    .replace(/<\/?(a|strong|em|code|del|span)\b[^>]*>/g, '');
  const chars = [...plain(html)];
  return chars.length > length ? `${chars.slice(0, length).join('')}…` : chars.join('');
}
