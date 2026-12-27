---
date: "2013-01-16T00:00:00+09:00"
slug: "octopress"
title: "Octopress でブログ始めた"
tags: ["note", "web"]
---

冗長の塊のような WordPress でブログやるのに疲れたので、最近話題になっていた Octopress で新しくブログを始めてみた。

構成は、

- Markdown
- Git
- rsync
- Cygwin
- SAKURA VPS

みたいな感じになってる。

DB も PHP も不要だからサーバサイドに環境構築もいらないし、DB のバックアップとか一切気にしなくていいから、ものすごい楽。そもそも個人利用のブログに DB なんて不要なんだよ。動的に HTML を生成する意味も別にないし。

Cygwin が想像以上に進化していたのも大きい。これのおかげで Windows 上で Ruby や Git が普通に使えるようになった。仮想環境の Linux とかだと邪魔くさいしめんどくさいし、ターミナル上げるだけで作業ができるのはうれしい。

サーバに上げるときも rsync (rake deploy) 使えば楽だし、簡単。もう sftp とかしなくていい。

これに慣れると WordPress には戻れそうもない。2年くらいまえに始めた WordPress は少しずつこっちに移行しよう。
