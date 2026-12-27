---
slug: "always-on-ssl"
title: "joekyo.com を HTTPS化した"
tags: ["web", "note", "kaizen"]
date: "2018-02-27T21:15:07+09:00"
---

<a href="https://www.amazon.co.jp/dp/B01N183E3H?tag=joekyo-22" target="_blank"><img src="https://images-fe.ssl-images-amazon.com/images/I/61STAmmcnvL._SL500_.jpg" alt="B01N183E3H" /></a>

去年のうちに終わらせる予定だったけど、めんどくさくてずっと先延ばしにしていた HTTPS化をようやく完了した。と言っても、コマンド一発叩いただけだけど・・・。

今後は HTTP でアクセスすると、勝手に HTTPS にリダイレクトされるはず。なので見てる人に特に影響はない。

定番の「[Let's Encrypt](https://letsencrypt.org/)」で HTTPS化したんだけど、**サーバの設定ファイル更新から再読込まで、全部自動でやってくれる**んだな。てっきり全部手動だと思って先延ばしにしてたのに・・・。

問題は「はてブ・ウィジェット」を利用してた「人気の記事」が出なくなったこと。あれ、HTTP でしか提供されてないらしく、HTTPS だと動かなくなる。これはしょうがないな、あとで代替案を検討しよう。

もっともおれとしては、人気の記事だけじゃなく全部見てほしいんだけどね。
