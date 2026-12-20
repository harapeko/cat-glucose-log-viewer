# cat-glucose-log-viewer

<img src="docs/cats/banner.svg" width="848" alt="ドット絵の猫たちが、原っぱでのんびりしている">

A viewer for personally reviewing your diabetic cat's glucose records, using the CSV you download from LibreView. It runs entirely in your browser; the contents of your records are never sent anywhere.

Currently the site is in Japanese and reads **Japanese LibreView CSV exports only**. For other countries and languages, see [issue #2].

Site: https://cat-glucose-log-viewer.harapeko.dev (instructions below, in Japanese)

The author made this to look back on their own cat's records and has published it. It is not a medical device and is not intended to diagnose, treat, or prevent any disease. Please consult your veterinarian about any treatment decisions.

Issues are welcome. Pull requests are not accepted.

The code is licensed under the MIT License. The care guide text is excluded and may not be reproduced. See [LICENSE](LICENSE).

## ねこ血糖ログビューア

FreeStyle リブレで測った、糖尿病の猫の血糖値の記録を、個人で見返すためのビューアです。LibreView からダウンロードした CSV を読み込むと、グラフや表で見られます。ブラウザの中だけで動き、記録の中身を外部へ送ることはありません。

今は画面が日本語で、読み込めるのは**日本の LibreView からダウンロードした CSV だけ**です。ほかの国や言語については [issue #2] をご覧ください。

サイト: https://cat-glucose-log-viewer.harapeko.dev

<img src="docs/cats/paws.svg" width="848" alt="">

### 使いかた

このサイトへの登録やログインは要りません。CSV がなくても、サイトのトップの「DEMO」を押すと、作り物の記録で画面を試せます。

|         <img src="docs/cats/step-1.svg" width="176" alt="">         |        <img src="docs/cats/step-2.svg" width="176" alt="">         |                   <img src="docs/cats/step-3.svg" width="176" alt="">                    |
| :-----------------------------------------------------------------: | :----------------------------------------------------------------: | :--------------------------------------------------------------------------------------: |
|                      1. CSV をダウンロードする                      |                         2. CSV を読み込む                          |                                      3. 記録を見る                                       |
| LibreView から CSV をダウンロードします。手順は、すぐ下にあります。 | サイトのトップか「CSV を読み込む」のページで、ファイルを選びます。 | ダッシュボードに、記録の最後の14日間が表示されます。期間は画面の上のほうで変えられます。 |

### CSV のダウンロードのしかた

1. [LibreView](https://www.libreview.com/) にログインします。

   <img src="docs/cats/download-1.svg" width="360" alt="">

2. 血糖値の履歴の画面で、右上の「グルコースデータのダウンロード」を押します。

   <img src="docs/cats/download-2.svg" width="360" alt="">

3. ロボットではないことの確認にチェックを入れて、「ダウンロード」を押します。CSV ファイルが保存されます。

   <img src="docs/cats/download-3.svg" width="360" alt="">

表計算ソフトなどで保存し直さず、そのまま読み込んでください。図は説明のために描いたもので、実際の画面とは見た目が違います。

<img src="docs/cats/peek.svg" width="848" alt="">

### 見られるページ

|                                                            | ページ                 | 内容                                                             |
| :--------------------------------------------------------: | ---------------------- | ---------------------------------------------------------------- |
|  <img src="docs/cats/face-chatora.svg" width="42" alt="">  | ダッシュボード         | 期間の平均・最高・最低と、目標範囲内の割合                       |
|   <img src="docs/cats/face-kuro.svg" width="42" alt="">    | 日内グラフ             | 1日ごとの血糖値のグラフ                                          |
|   <img src="docs/cats/face-shiro.svg" width="42" alt="">   | 日内パターン           | 期間の記録を時刻ごとに重ねたグラフ                               |
|   <img src="docs/cats/face-mike.svg" width="42" alt="">    | 週別サマリ・月別サマリ | 日ごとの平均・最低・最高を、週の表と月のカレンダーにまとめたもの |
| <img src="docs/cats/face-hachiware.svg" width="42" alt=""> | 投与と食事の記録       | 注射と食事の時刻と、その前後の血糖値                             |
|   <img src="docs/cats/face-saba.svg" width="42" alt="">    | 目標範囲内の時間       | 血糖値の範囲ごとの割合                                           |
|   <img src="docs/cats/face-siam.svg" width="42" alt="">    | 履歴                   | 15分ごとの記録と、食事・インスリン・メモの一覧                   |
|   <img src="docs/cats/face-cream.svg" width="42" alt="">   | ケアガイド             | 糖尿病の猫のお世話について、作者が調べてまとめたもの             |

### 食事・インスリンの入力例

食事・インスリン・メモは、リブレのアプリで入力したものが表示されます。このサイトでは入力できません。アプリでは、血糖値の画面の右上にある鉛筆のマークから入力します。

| アプリで入力するもの | 入力例                               | このサイトでの表示 |
| -------------------- | ------------------------------------ | ------------------ |
| 食事                 | グラムに「30」                       | 食事30g            |
| 食事とコメント       | グラムに「30」、コメントに「ドライ」 | 食事30g／ドライ    |
| インスリン           | 単位に「1」                          | インスリン1単位    |
| コメントだけ         | 「よく寝ていた」                     | よく寝ていた       |

- 数字は書き方の例です。フードやインスリンの量の目安ではありません。
- フードは、食事として入力してください。コメントだけに「ドライ30g」と書くとメモの扱いになり、「投与と食事の記録」には出ません。
- グラムは、本来は炭水化物の量を入れる欄です。このサイトは入れた数をそのまま表示するので、フードの重さを入れても使えます。獣医師に見せるときは、どちらの数かを伝えてください。
- インスリンは、超速効型と持効型のどちらの欄に入れても、同じように表示します。
- 食事と注射は、それぞれの時刻で入力してください。同じ時刻だとどちらが先か分からないので、「同時刻」と表示します。

<img src="docs/cats/paws.svg" width="848" alt="">

### そのほか

|                                                         | 知っておいてほしいこと                                                                                                                                                                                                            |
| :-----------------------------------------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/cats/tip-forget.svg" width="90" alt="">  | 読み込んだ記録は保存しません。再読み込みしたりタブを閉じたりすると消えるので、続けて見るときは、もう一度 CSV を選んでください。                                                                                                   |
| <img src="docs/cats/tip-shared.svg" width="90" alt="">  | 共用の端末では、見終わったら「CSV を読み込む」のページで「全部消す」を押してください。                                                                                                                                            |
|  <img src="docs/cats/tip-paper.svg" width="90" alt="">  | ブラウザの印刷で、A4 に印刷できます。CSV に入っている生成者の名前も印刷されます。                                                                                                                                                 |
| <img src="docs/cats/tip-offline.svg" width="90" alt=""> | 一度開いたブラウザなら、オフラインでも使えます。                                                                                                                                                                                  |
|  <img src="docs/cats/tip-past.svg" width="90" alt="">   | 過去の記録を見返すためのサイトです。今の血糖値は、リブレのアプリかリーダーで確かめてください。                                                                                                                                    |
|  <img src="docs/cats/tip-help.svg" width="90" alt="">   | CSV を読み込めないときや表示がおかしいときは、[issue](https://github.com/harapeko/cat-glucose-log-viewer/issues) で知らせてください。issue は誰でも読めるので、CSV のファイル・名前・シリアル番号・記録の値は貼らないでください。 |

### このサイトについて

作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。

issue は受け付けていますが、プルリクエストは受け付けていません。

コードは MIT ライセンスです。ケアガイドの文章は対象外で、転載はできません。詳しくは [LICENSE](LICENSE) をご覧ください。

<img src="docs/cats/goodnight.svg" width="848" alt="ドット絵の猫たちが、ならんで眠っている">

[issue #2]: https://github.com/harapeko/cat-glucose-log-viewer/issues/2
