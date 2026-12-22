# cat-glucose-log-viewer（ねこ血糖ログビューア）

日本の LibreView からダウンロードした CSV を読み込み、糖尿病の猫1匹の血糖値（mg/dL）の記録を見返すサイト。ブラウザの中だけで動く。

## 守ること

- 記録の中身（CSV の1行目にある生成者の名前も含む）をブラウザの外へ送らない。アクセス解析・エラー報告・共有のリンクを足さない。外のスクリプト・フォント・画像を読まない
- 医療機器ではない。病名の候補・投与量・治療の提案を出す機能を作らない
- 情報を手で入れる場所を作らない。入っていない項目を推奨値や計算で埋めて表示しない
- README の文と、画面に出す一部の文言（各ページの下・「このサイトについて」・取り込みの画面）は、使う人が決めた文言。変える前に使う人に確かめる
- 名前や実際の記録（日付と値）をリポジトリに入れない。テスト用の CSV は作り物で作る
- issue を立てる・告知する・push するなど、外に向けたことはする前に使う人に確かめる

## コードの決まり

- 血糖値の範囲の区切りは `src/shared/readings/bands.ts` の1か所から引く
- 画面の文言はコードに直接書かず、`src/shared/i18n/` の辞書から引く。今は日本語（`ja.ts`）だけで、言語を足すときは同じ形の辞書を1つ足す
- 画面は Hono の JSX で描き、`src/app.tsx` の `createApp` で組み立てる。テストでは `app.request` で描いた HTML の文字列を確かめる（JSX の型は属性名のつづり間違いを見つけない）
- Hono 5 は ESM で使う。Service Worker には `@hono/service-worker` の `handle(app, {})` を使い、404 を通信に回さない
- 置くのは静的ファイルだけ（最初のページ・検索から開ける記事と CSV の手順のページ・`images/`・`register.js`・`sw.js`・`robots.txt`・`sitemap.xml`）。サイトマップには、最初のページと検索から開けるページだけを書く。置き場所（Cloudflare。設定は `wrangler.jsonc`）は、ファイルのないどの URL にも最初のページを返し、最初のページはサイトの説明（検索エンジンと開けないブラウザに届く文）を置き、Service Worker を登録して同じ URL を開き直す。最初のページにケアガイドの文章は置かない。検索から開ける記事のページ（`src/first-page/searchPage.tsx`）は、ケアガイドの記事のすべてを、画面と同じ文のデータから作る。記事を足す・文を変えるときは、検索からその記事だけを開いた人が、家で治療を変えてしまわない文にする。CSV をダウンロードする手順のページ（`src/first-page/downloadPage.tsx`、URL は `/import/download`）も、画面と同じ辞書の文から作る。Service Worker（`src/sw/`）は外枠と表示用スクリプトを返す。画面は各タブの Hono が描く（`src/page/viewer.ts`）。フォームを通信に回さない
- ないファイル（`/login`・`/backup.sql` など）を探しに来た相手は、`dist/_redirects` で別のサイト「迷子の子猫」の終わらない夜へ飛ばす。扉の一覧は `maigo-no-koneko/probes` に1つだけ置き、ここには写さない。このサイトの URL が扉とぶつかるとビルドが止まる。版を上げるときは、扉の一覧の差分を見る。遊びのページはこのサイトに置かない
- `images/` は、リンクを貼ったときの画像（サイト・CSV の手順・記録の見方の3記事。ほかの記事はサイトの画像を使う）と、検索結果とタブに出るアイコンだけで、画面の中には出さない。記録を見る画面のタブには、ビルドで Service Worker に埋め込んだアイコンを出す。絵は `scripts/images/Scenes.tsx` にあり、サイトの名前・題・記事の題を変えたら `bun run images` で描き直す。GitHub のリポジトリに出す画像（`.github/social-preview.png`）も一緒に描き直されるので、変わったら GitHub の設定画面（Social preview）で入れ直す。検索エンジンに伝えるデータ（`src/first-page/structuredData.ts`）には、評価や確かめていない日付を入れない
- 元の CSV と置き換え待ちの CSV はタブのメモリだけに置く（`memoryCsvStore`）。日付を含むリンクの行き先もタブ内だけで扱う。再読み込みや別タブで復元しない
- CSP は `src/shared/http/csp.ts` の1か所に書き、置き場所の `_headers`（ビルドで作る）と Hono のレスポンスの両方に付ける。表示画面では `connect-src` と `form-action` を両方とも `'none'` にし、画像は HTML に埋め込んだタブのアイコン（`data:`）だけを許す（`img-src 'self'` は、記録を置かない静的なページにだけ付ける）。`'unsafe-inline'` は使わない
- CSS は `hono/css` で書く。外枠の `<style>` にはレスポンスごとに作る nonce を付け、CSP の `style-src` でそれだけを許す。`style` 属性は CSP で止まるので使わない（クラスにする）
- 部品の見た目は猫のドット絵にそろえる。角丸・ぼかした影・枠で囲んだカードを使わない。押せる所は `--dot-edge` の縁（`src/shared/ui/buttons.ts`）、まとまりは題の下の草の線（`Card.tsx`）で示す
- 猫のドット絵は `src/shared/cats/` の文字の絵から SVG を描く（画像ファイルは CSP で読めない）。飾りなので `aria-hidden` と `no-print` を付け、グラフと表の中には置かない。ケアガイドの緊急時の対応のページでは、見出しとページの下に出さない。ページごとの猫は `navItems.ts` で決め、README の表と合わせる
- DEMO の記録は `src/shared/libre/demoCsv.ts` の計算だけで作る。実際の記録を使わない。DEMO 中は、生成者の名前の所（印刷にも出る）と、記録を扱う画面の上に、作り物だと必ず出す。自分の CSV を読み込んであるときは、DEMO で置き換えない
- 型は3つに分けて調べる: `tsconfig.json`（Bun・テスト・アプリ）、`tsconfig.sw.json`（Service Worker）、`tsconfig.page.json`（登録と各タブの表示用スクリプト）
- 決まった数の理由はその定数のそばのコメントに1行で書く
- `src/content/care-guide/` にはケアガイドの文章のデータだけを置く。LICENSE でこのフォルダを MIT の対象外にしているので、型や描く仕組みなどのコードは別の所に置く
- 依存は `^` なしの固定のバージョンで入れる（bunfig.toml の設定）。バージョンは package.json を見る
- 検査が通らないときに、lint と整形の基準を緩めない。tsconfig の設定も外さない

## 決めてあるがまだ作っていないもの

- 時計は `createApp` の引数で渡し、テストで差し替える

## コマンド

- `bun install`: 依存を入れ、git のフック（`.githooks/`）を使うよう設定する
- `bun run check`: 型・lint・整形・テストをまとめて確かめる。コミットの前にフックでも走る。作業中は関係するテストを `bun test ./対象ファイル` で先に確かめる
- `bun run format`: 整形する
- `bun test`: テストだけ走らせる
- `bun run build`: `dist/` にサイトを作る
- `bun run images`: `src/first-page/images/` の PNG と `.github/social-preview.png` を描き直す（Playwright の Chromium と、Mac のフォントを使う）
- `bun run dev`: 開発サーバー（http://localhost:3100/）。`src` を書き換えると作り直す。作り直した直後は前の画面が出て、その裏で Service Worker が入れ替わり（数秒かかることがある）、そのあとの再読み込みから新しい画面になる（DevTools の Application → Service Workers の「Update on reload」を使うと、1回目から切り替わる）
- `bun run e2e`: Chromium で、Service Worker を通したサイトを確かめる（Playwright。開発サーバーを 3200 で動かす）。テストのファイルは `e2e/*.e2e.ts`（`*.spec.ts` にすると `bun test` が拾う）
- `bun run e2e:compat` は CSV・日付操作・印刷・再読み込みを Chromium、WebKit、iPhone・Android 相当で確認。初回は `bunx playwright install chromium webkit`。WebKit の印刷は CSS の表示までで、A4 の PDF と改ページは `check:full` の Chromium で確認する
- `bun run check:full` は `check` と E2E を順に実行。前段が失敗したら E2E は未実施。既存サーバーは再利用しない。表示・印刷・CSV・保存・通信・ルーティング・配信・依存・E2E 自体を変えたらレビュー前に使う。直前に同じ検査を重ねない
- `bun run quality` で新しく作った配信物のサイズと過去の Stryker 結果の状態を調べる。読み取りや集計の重要な変更では `bun run mutation` を別途検討する。過去のレポートを今回の成績にしない
- 取り込み・複数端末・日付境界は `src/shared/libre/` と `src/shared/store/`、画面間の引き継ぎ・オフライン・印刷は `e2e/` を参照。日時は測定器の表記を保つ。合成 CSV は `src/testing/libreCsv.ts` から作る
- 型検査（`bun run typecheck`）の `bun check --no-script` から `--no-script` を外さない。外すと `check` スクリプトが自分を呼び続ける

## 進め方

- コミットの前に止まり、差分とコミットメッセージの案を見せ、使う人のレビューが通ってからコミットする。1つのコミットは小さくし、済んでから次の作業に移る
- コミットメッセージは日本語で「種類(範囲): 内容」。Co-Authored-By の行は書かない（commit-msg のフックが止める）
- フックを `--no-verify` などで飛ばさない
- 聞くのは使う人にしか決められないことだけにし、1つずつ聞く。ふつうの既定がある小さなことは、コミットの案に書いてレビューで確かめてもらう
- 道具や決まりは、このサイトで何を防ぐかを言えるときだけ足す
