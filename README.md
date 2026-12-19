# cat-glucose-log-viewer

<img src="docs/cats/banner.svg" width="848" alt="ドット絵の猫たちが、原っぱでのんびりしている">

A viewer for personally reviewing your diabetic cat's glucose records, using the CSV you download from LibreView. It runs entirely in your browser; the contents of your records are never sent anywhere.

Currently the site is in Japanese and reads **Japanese LibreView CSV exports only**. For other countries and languages, see [issue #2].

**Open the site:** https://cat-glucose-log-viewer.harapeko.dev (in Japanese; the how-to below is in Japanese, too)

The author made this to look back on their own cat's records and has published it. It is not a medical device and is not intended to diagnose, treat, or prevent any disease. Please consult your veterinarian about any treatment decisions.

Issues are welcome. Pull requests are not accepted.

The code is licensed under the MIT License. The care guide text is excluded and may not be reproduced. See [LICENSE](LICENSE).

## ねこ血糖ログビューア

LibreView からダウンロードした CSV を読み込み、糖尿病の猫の血糖値の記録を個人で見返すためのビューアです。ブラウザの中だけで動き、記録の中身を外部へ送ることはありません。

今は画面が日本語で、読み込めるのは**日本の LibreView からダウンロードした CSV だけ**です。ほかの国や言語については [issue #2] をご覧ください。

**サイトはこちら:** https://cat-glucose-log-viewer.harapeko.dev

<img src="docs/cats/paws.svg" width="848" alt="">

### 使いかた

猫がおひざで寝ているあいだに、どうぞ。登録もログインもいりません。

|                                                                      <img src="docs/cats/step-1.svg" width="176" alt="">                                                                       |                     <img src="docs/cats/step-2.svg" width="176" alt="">                      |                             <img src="docs/cats/step-3.svg" width="176" alt="">                              |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: |
|                                                                                   **1. CSV をもらってくる**                                                                                    |                                   **2. サイトに読み込む**                                    |                                           **3. のんびりながめる**                                            |
| ブラウザで [LibreView](https://www.libreview.com/) にログインして、血糖値の履歴の画面から、グルコースデータの CSV をダウンロードします。保存し直さず、もらったままのファイルを使ってください。 | サイトの「CSV を読み込む」を開いて、さっきのファイルを選び、「読み込む」をぽちっと押します。 | ダッシュボードが開いたら、できあがり。最初は、記録の最後の14日間が出ます。期間は、上のボタンで変えられます。 |

<img src="docs/cats/peek.svg" width="848" alt="">

### どのページを見る？

|                                                            | こんなとき                           | 見るページ                 |
| :--------------------------------------------------------: | ------------------------------------ | -------------------------- |
|  <img src="docs/cats/face-chatora.svg" width="42" alt="">  | 最近どうだったか、ざっくり知りたい   | **ダッシュボード**         |
|   <img src="docs/cats/face-kuro.svg" width="42" alt="">    | あの日の一日を、じっくり見たい       | **日内グラフ**             |
|   <img src="docs/cats/face-shiro.svg" width="42" alt="">   | 何時ごろに高め・低めだったか見たい   | **日内パターン**           |
|   <img src="docs/cats/face-mike.svg" width="42" alt="">    | 1週間や1か月を、まとめて見たい       | **週別サマリ・月別サマリ** |
| <img src="docs/cats/face-hachiware.svg" width="42" alt=""> | 注射とごはんの時間を見返したい       | **投与と食事の記録**       |
|   <img src="docs/cats/face-saba.svg" width="42" alt="">    | 目標範囲にどのくらいいたか見たい     | **目標範囲内の時間**       |
|   <img src="docs/cats/face-siam.svg" width="42" alt="">    | 数字もメモも、順番にぜんぶ見たい     | **履歴**                   |
|   <img src="docs/cats/face-cream.svg" width="42" alt="">   | お世話のことや、言葉の意味を調べたい | **ケアガイド**             |

ごはん・注射・メモは、リブレに入力してあるものが出ます。このサイトで書き足すことはできません。

<img src="docs/cats/paws.svg" width="848" alt="">

### ちょっとしたこと

|                                                         | ひとこと                                                                                                                                                                                    |
| :-----------------------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/cats/tip-forget.svg" width="90" alt="">  | **すぐ忘れるサイトです。** 再読み込みしたりタブを閉じたりすると、読み込んだ記録は消えます。また見たくなったら、もう一度 CSV を選んでください。                                              |
| <img src="docs/cats/tip-shared.svg" width="90" alt="">  | **みんなで使うパソコンやスマホでは、** 見終わったら「CSV を読み込む」のページの「全部消す」を押してください。                                                                               |
|  <img src="docs/cats/tip-paper.svg" width="90" alt="">  | **紙でも見られます。** ブラウザの印刷を使うと、A4 で印刷できます。CSV に入っている生成者の名前も、いっしょに印刷されます。                                                                  |
| <img src="docs/cats/tip-offline.svg" width="90" alt=""> | **電波がなくても大丈夫。** 一度開いたことのあるブラウザなら、オフラインでも使えます。                                                                                                       |
|  <img src="docs/cats/tip-past.svg" width="90" alt="">   | **今の血糖値は出ません。** これまでの記録を見返すサイトなので、今の値はリブレのアプリやリーダーで見てください。                                                                             |
|  <img src="docs/cats/tip-help.svg" width="90" alt="">   | **うまく読み込めないときは、** [issue](https://github.com/harapeko/cat-glucose-log-viewer/issues) で教えてください。だれでも見られる場所なので、CSV・名前・記録の値は貼らないでくださいね。 |

### だいじなこと

作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。

issue は受け付けていますが、プルリクエストは受け付けていません。

コードは MIT ライセンスです。ケアガイドの文章は対象外で、転載はできません。詳しくは [LICENSE](LICENSE) をご覧ください。

<img src="docs/cats/goodnight.svg" width="848" alt="ドット絵の猫たちが、ならんで眠っている">

[issue #2]: https://github.com/harapeko/cat-glucose-log-viewer/issues/2
