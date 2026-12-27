// サイトごとに変わる値。ここを直せば、ページ、RSS、サイトマップ、確認スクリプトに反映される
/** 本来の URL（さくらで公開中）。記事の中の自分のサイトへのリンクは、このドメインで書く */
export const mainUrl = 'https://joekyo.com';
export const siteHost = new URL(mainUrl).hostname;
// GitHub Pages で試す間は、公開側の GitHub Actions が SITE_ORIGIN と BASE_PATH を指定する。指定がなければ本来の URL
export const siteOrigin = process.env.SITE_ORIGIN || mainUrl;
/** サイトの URL の先頭にあるフォルダ名（例: /joekyo）。ページ内の `/` 始まりのパスには、これを付ける */
export const basePath = process.env.BASE_PATH || '';
export const siteUrl = siteOrigin + basePath;
/** 本来の URL 以外で公開するとき（お試し）は、検索エンジンに載せない */
export const isTrial = siteUrl !== mainUrl;
/** `/` 始まりのパスに basePath を付ける */
export const withBase = (path) => basePath + path;
export const siteName = 'Joekyo.com';
export const siteDescription = '人生に繁栄をもたらすブログ';
export const analyticsId = 'G-4EW61PD12M';
/** 共有したときに出る画像（1200×630）。npm run og-image で作り直す */
export const shareImage = '/images/joekyo_com.png';
export const xUrl = 'https://x.com/Joekyo_com';

/** このサイトの URL の先頭に当たる正規表現（www 付きも同じサイトとみなす） */
export const ownOrigin = `https?://(?:www\\.)?${siteHost.replaceAll('.', '\\.')}(?=[/?#"]|$)`;
