---
date: "2016-08-28T05:07:09Z"
slug: "new-server-pc"
tags: ["gadget"]
title: "サーバ用 PC を新調した"
toc: true
---

<a href="https://www.amazon.co.jp/dp/B010T6CWI2/?tag=joekyo-22" target="_blank"><img src="https://m.media-amazon.com/images/I/51Gq81DIpEL._SL500_.jpg" alt="B010T6CWI2" /></a>

かれこれ 6年以上常時起動しているテレビ録画用サーバー PC が先日、限界に達した。帰省時に不安なのでシャットダウンしていたのだが、帰ってきて電源を入れてみたら起動しない。OS が立ち上がって直後にブルーバックを連発する、温まってきた頃にブルーバックが収まる。原因はよくわからないが電源周りが寿命なんだと思う。

電源だけ買い替えるのもあれなので、いっそのこと全部組み直すことにした。6年以上も使ってたんだから全部寿命だ。**前回はサーバ用 PC とメイン PC を違う構成で組んだが、今回はほぼ同じ構成にすることにした**。次回、メイン PC をほぼ同じ構成で新調する。これならハードウェアのノウハウを共有できるし (まあそんな大げさな話でもないと思うが・・・)、なにより今回組んだ実績があるので、次回のメイン PC を組む段階で余計なトラブルに遭遇する確率が低くなる。

規格統一万歳。

## ハードウェア構成

ゲーマーでもスペック厨でもないので、それなりの性能で手頃な価格であればそれでよい。なので今回は以下のような構成になった。

- ミドルタワー型アルミケース (いままで使ってたやつの再利用、けっこう高かったしもう 5年は使える)
- <a href="https://www.amazon.co.jp/dp/B010T6CWI2?tag=joekyo-22" target="_blank">Intel CPU Core i5-6500 3.2GHz 6Mキャッシュ 4コア/4スレッド LGA1151 BX80662I56500 【BOX】</a>
- <a href="https://www.amazon.co.jp/dp/B014F7BM3M?tag=joekyo-22" target="_blank">ASUSTeK Intel H170搭載 マザーボード LGA1151対応 H170M-PLUS 【uATX】</a>
- <a href="https://www.amazon.co.jp/dp/B0123ZCD36?tag=joekyo-22" target="_blank">CORSAIR DDR4 メモリモジュール VENGEANCE LPX Series 8GB×2枚キット CMK16GX4M2A2133C13</a>
- <a href="https://www.amazon.co.jp/dp/B0194MV5U8?tag=joekyo-22" target="_blank">SD8SN8U-128G-1122 [X400 SSD（128GB M.2(2280) SATA6G 5年保証）]</a>
- <a href="https://www.amazon.co.jp/dp/B01BYLY4DM?tag=joekyo-22" target="_blank">WD HDD 内蔵ハードディスク 3.5インチ 8TB WD Red WD80EFZX/SATA3.0/3年保証</a>
- <a href="https://www.amazon.co.jp/dp/B00FZSG722?tag=joekyo-22" target="_blank">SilverStone 300W SFX 80+Bronze 電源 SST-ST30SF</a>
- <a href="https://www.amazon.co.jp/dp/B006Z276X6?tag=joekyo-22" target="_blank">CoolerMaster Intel/AMD両CPU対応 サイドフロー型CPUクーラー Hyper TX3 EVO (型番:RR-TX3E-28PK-J1)</a>

こんな感じだ。外見上、大きく進化したと感じたのは SSD だ。非常にコンパクトな上に、M.2 インターフェースでマザーボードに直挿しできるようになったのは非常にありがたい、もうケーブルいらない。

加えて CPU クーラーの取り付けが随分楽になったという印象。昔は固くて非常に苦労したが、今のやつはそんなに力も入れずにピンを押し込んで終わり。まだ改善の余地はあるが、昔よりはぜんぜん良くなっている。

電源周りのインターフェースは相変わらず汚い。マザーボードに何本電源ケーブル挿させるんだよ。ただ今回はコンパクトな SFX 電源を採用したので、それには満足している、小さいし静かだ。

## OS インストール

OS は Windows をなるべく使いたくないという理由で Ubuntu にした、CentOS はもう使いたくないので却下。

- [Ubuntu 16.04.1 LTS](http://www.ubuntu.com/download/desktop)

今回は OS が Windows ではなく Ubuntu な上に、M.2 の SSD という未知の構成だったので、問題なく起動できるか不安だったが、特にこれといったトラブルもなく普通にインストールおよび起動できた。

OS のインストールには DVD ドライブがないので USB メモリを使用した。予め Windows 上で [Universal USB Installer](http://www.pendrivelinux.com/universal-usb-installer-easy-as-1-2-3/) を使用して Ubuntu の ISO イメージからインストール用 USB メモリを作成しておいた。USB メモリ作成から OS インストールまで特にエラーは発生しなかった。

インストール自体は問題なかったが、インストール後にアップデートを実行しようとすると、なぜかうまくアップデートできない。プログレスバーが 100% まで進んで、そのままインストール前の状態に戻る。エラーも表示されないし、何が原因なのかまったく検討もつかなかったが、**とりあえず IPv6 を無効にしてみたら問題なく動作するようになった**。こんな調子じゃいつまでたっても IPv6 を使えるようにならないと思うけど大丈夫なのかね。とりあえず動いてるのでよしとした。

## 感想

**やっぱ新しい PC はいい、すばらしい**。あとは最低 5年間は問題なく動作してくれることを祈るばかりだ。
