# Joekyo.com

ブログ「Joekyo.com」のソースです。[Astro](https://astro.build/) で作った静的サイトで、記事は `content/post/` の Markdown です。

公開先（お試し中）: <https://sunonex.github.io/joekyo/>

## 使い方

Node.js 22.23.4 以上が必要です。

```sh
npm install
npm run dev       # 開発用サーバー
npm run verify    # ビルドと確認
```

`main` への push のたびに、GitHub Actions がビルドと確認をして GitHub Pages に公開します。
