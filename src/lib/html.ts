// 記事の本文（HTML）の加工
import { basePath, ownOrigin } from './site.mjs';
import { plain } from './text';

const external = new RegExp(`\\shref="(?!${ownOrigin})https?://`, 'i');

/** 本文の最初の見出しが題名と同じなら、2回表示しないように取り除く */
export const dropTitleHeading = (html: string, title: string) =>
  html.replace(/^\s*<h1\b[^>]*>([\s\S]*?)<\/h1>/, (all, inner: string) =>
    plain(inner.replace(/<[^>]+>/g, '')) === title ? '' : all,
  );

/** 本文の `/` 始まりのリンクと画像に basePath を付ける。何度呼んでも二重には付けない */
export const rebase = (html: string) =>
  basePath
    ? html.replace(/<(?:a|img|source|video|audio|iframe)\b[^>]*>/g, (tag) =>
        tag.replace(/(\s(?:href|src)=")(\/(?!\/)[^"]*)/g, (all, attr: string, path: string) =>
          path.startsWith(`${basePath}/`) ? all : attr + basePath + path,
        ),
      )
    : html;

/** 外部のサイトへのリンクは、新しいタブで開くようにする */
const openExternalInNewTab = (html: string) =>
  html.replace(/<a\s[^>]*>/g, (tag) => {
    if (!external.test(tag)) return tag;
    const rel = new Set(tag.match(/\srel="([^"]*)"/)?.[1].split(/\s+/)).add('noopener');
    return tag.replace(/\s(?:target|rel)="[^"]*"/g, '').replace(/>$/, ` target="_blank" rel="${[...rel].join(' ')}">`);
  });

/** 記事ページに表示する形にする。画像と動画は、画面に近づいてから読み込む */
export const forPage = (html: string) => openExternalInNewTab(html).replace(/<(img|iframe) /g, '<$1 loading="lazy" ');
