# テストシナリオ

to-you-design（nextjs-portfolio）全体のテストシナリオ一覧。自動化状況は2026-12-28時点（PR #237時点）。

## 凡例

- **自動**: 既存の自動テストでカバー済み（括弧内はテストファイル）
- **自動（今回追加/修正）**: 2026-12-28のPR #237追加コミットで追加・修正したテスト
- **手動確認**: 自動化されておらず、プレビュー/本番での目視確認が必要

## 実行方法

| 種別 | コマンド | 対象 |
|---|---|---|
| ユニット/インテグレーション（node） | `pnpm vitest run --project node` | `**/*.node.test.{ts,tsx}` |
| ブラウザ（VRT） | `pnpm vitest run --project browser` | `**/*.browser.test.tsx` |
| E2E | `pnpm playwright` | `__tests__/e2e/*.spec.ts`（モック起動） |
| 型チェック | `pnpm typecheck` | 全体 |
| Lint | `pnpm lint` | oxlint（警告0） |

## 1. トップページ（/）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-1-01 | FV（ファーストビュー） | 表示 | トップを開く | PC幅で表示 | 「To You Design」タイトル・CGモデルが表示される | 手動確認（E2E: タイトル表示のみ自動） |
| TS-1-02 | FV | レスポンシブ | SP幅（〜500px） | トップを表示 | タイトルが1行で表示され改行しない | 手動確認 |
| TS-1-03 | FV | CG画質 | SP/PC | トップを表示 | SPはdpr[1,2]、PCは0.8で描画される | 手動確認 |
| TS-1-04 | ヘッダー | ナビゲーション | トップ表示中 | 各メニューをクリック | About/Portfolio/Blog/Contactへ遷移する | 手動確認（E2E: ハンバーガー表示は自動） |
| TS-1-05 | ヘッダー | SPメニュー | SP幅 | ハンバーガーを開閉 | メニューが開閉しaria-expandedとbody overflowが更新される | 自動（header.node.test） |
| TS-1-06 | ヘッダー | アクセシビリティ | SP幅・キーボード操作 | フォーカストラップにフォーカス | ハンバーガーメニューにフォーカスが移る | 自動（header.node.test） |
| TS-1-07 | スキル | 表示・並び順 | API正常 | トップのスキル欄を見る | Frontend/Backend/Infra/Otherがid昇順で表示される | 自動（home-skills.node.test） |
| TS-1-08 | スキル | 空データ | スキル0件 | トップを表示 | スキルが描画されない（崩れない） | 自動（home-skills.node.test） |
| TS-1-09 | スキル | API失敗時フォールバック | スキルAPIが例外 | トップを表示 | 静的フォールバック（mock JSON）のスキルが表示される | 自動（今回修正） |
| TS-1-10 | スキル要素 | アコーディオン | スキル表示中 | 要素をクリック | 説明が開閉する | 自動（skill-element.node.test） |
| TS-1-11 | ポートフォリオスライド | 表示 | ポートフォリオ3件以上 | トップを表示 | スライドが表示される | 自動（home-portfolio-slide.node.test） |
| TS-1-12 | ポートフォリオスライド | 余白・重なり | SP幅・複数件 | スライドを横スクロール | カード間に余白があり重ならない | 手動確認 |
| TS-1-13 | ポートフォリオスライド | 矢印操作 | PC/SP | 前後矢印をクリック | スライドが送られる／戻る | 手動確認 |
| TS-1-14 | Blogプレビュー | 表示 | Zenn記事あり | トップのBlog欄を見る | 最新3件が日付・♡いいね数・タイトルで表示される | 自動（home-blog-item.node.test：今回追加） |
| TS-1-15 | Blogプレビュー | いいね数0件 | liked_count=0 | トップを表示 | 「♡0」と表示される | 自動（今回追加） |
| TS-1-16 | Blogプレビュー | いいね数大 | liked_count=12345 | トップを表示 | 「♡12345」と表示される | 自動（今回追加） |
| TS-1-17 | Blogプレビュー | リンク | Blog表示中 | 記事をクリック | Zenn記事が新しいタブで開く | 自動（今回追加） |
| TS-1-18 | Blogプレビュー | 記事0件 | Zenn取得失敗/0件 | トップを表示 | Blogセクション自体が表示されない | 手動確認（fetchZennArticlesの空配列は自動） |
| TS-1-19 | History | 表示 | 経歴データあり | トップ/AboutのHistoryを見る | 日付と内容がタイムライン表示される | 自動（career-history-timeline.node.test） |
| TS-1-20 | History | API失敗時フォールバック | 経歴APIが例外 | 表示する | 静的フォールバックの経歴が表示される | 自動（今回修正） |
| TS-1-21 | History | 空データ | data=undefined | 表示する | 何も描画されない | 自動（career-history-timeline.node.test） |
| TS-1-22 | 職歴（Job） | 表示 | 職歴データあり | 表示する | 職歴タイムラインが表示される | 自動（job-timeline.node.test） |
| TS-1-23 | 職歴（Job） | 空データ | データ0件 | 表示する | 「データはありません」と表示される | 自動（job-timeline.node.test） |
| TS-1-24 | 職歴（Job） | API失敗時フォールバック | 職歴APIが例外 | 表示する | 静的フォールバックの職歴が表示される | 自動（今回修正） |
| TS-1-25 | 資格（License） | 表示 | 資格データあり | 表示する | 資格一覧テーブルが表示される | 自動（license-list.node.test） |
| TS-1-26 | 資格（License） | 空データ | データ0件 | 表示する | 「データはありません」と表示される | 自動（license-list.node.test） |
| TS-1-27 | 資格（License） | API失敗時フォールバック | 資格APIが例外 | 表示する | 静的フォールバックの資格が表示される | 自動（今回修正） |
| TS-1-28 | フェードイン | アニメーション | スクロール | 要素が画面内に入る | is-visibleクラスが付き表示される | 自動（use-fadeIn.node.test） |

## 2. ポートフォリオ一覧（/portfolios）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-2-01 | 一覧 | 表示 | データあり | 一覧を開く | ポートフォリオカードが並ぶ | 自動（portfolio-list.node.test） |
| TS-2-02 | 一覧 | 並び替え（新しい順） | order=newクエリ | 一覧を開く | 新しい順に並ぶ | 自動（portfolio-list.node.test） |
| TS-2-03 | 一覧 | 並び替え（古い順） | order=oldクエリ | 一覧を開く | 古い順に並ぶ | 自動（portfolio-list.node.test） |
| TS-2-04 | 一覧 | 絞り込み変更 | 一覧表示中 | 絞り込みを変更 | 表示順が変わりクエリに反映される | 自動（portfolio-list.node.test） |
| TS-2-05 | 一覧 | 絞り込み解除 | 絞り込み中 | 元に戻す | クエリが消える | 自動（portfolio-list.node.test） |
| TS-2-06 | 一覧 | カード画像 | SP/PC | 一覧を表示 | 画像が崩れず表示される | 手動確認 |
| TS-2-07 | 一覧 | 0件 | データ0件 | 一覧を開く | 空状態でも崩れない | 手動確認 |

## 3. ポートフォリオ詳細（/portfolios/[id]）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-3-01 | 詳細 | 表示 | 存在するid | 詳細を開く | タイトル・日付・タグ・画像・本文が表示される | 手動確認 |
| TS-3-02 | 詳細 | Markdown本文 | body_markdownあり | 詳細を開く | 自由形式の本文がMarkdown描画される | 自動（integration/portfolios.node.test） |
| TS-3-03 | 詳細 | Markdown安全性 | HTML/危険なURL含む本文 | 詳細を開く | 実行可能な要素として表示されない | 自動（integration/portfolios.node.test） |
| TS-3-04 | 詳細 | Markdownリスト | ol/ul含む本文 | 詳細を開く | 左端が揃って表示される | 手動確認 |
| TS-3-05 | 詳細 | 旧形式本文 | body_markdownなし | 詳細を開く | about/function/appeal形式で表示される | 手動確認 |
| TS-3-06 | トップ画像 | SP表示 | SP幅 | 詳細を開く | 画像が横長（16:9）で縦長に崩れない | 手動確認（PR #234） |
| TS-3-07 | 画像ダイアログ | 開く | 詳細表示中 | 画像をクリック | モーダルで画像が拡大表示される | 自動（common-modal.node.test） |
| TS-3-08 | 画像ダイアログ | 閉じる | モーダル表示中 | 閉じるボタンを押す | モーダルが閉じる | 自動（common-modal.node.test） |
| TS-3-09 | prev/next | 表示・遷移 | 前後記事あり | リンクをクリック | 前後の記事タイトルが表示され遷移する | 自動（post-navigation.node.test） |
| TS-3-10 | prev/next | 端の記事 | 前後どちらか無し | 詳細を開く | 無い側のリンクが表示されない | 自動（post-navigation.node.test：タイトル空） |
| TS-3-11 | 詳細 | 404 | 存在しないid | 詳細を開く | 404ページが表示される | 手動確認 |
| TS-3-12 | 詳細 | 外部リンク | front_url/GitHubあり | リンクをクリック | 公開サイト/GitHubが開く | 手動確認 |

## 4. ブログ一覧（/blog）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-4-01 | ブログ一覧 | 表示 | Zenn記事あり | /blogを開く | 記事一覧（絵文字・日付・タイトル・タグ・♡）が表示される | 自動（integration/blog.node.test） |
| TS-4-02 | ブログ一覧 | 並び順 | 複数記事 | /blogを開く | 新しい順に並ぶ | 自動（zenn.node.test：今回追加） |
| TS-4-03 | ブログ一覧 | おすすめ（ランダム） | 記事複数 | /blogを開く | ランダムに指定件数が表示される | 自動（zenn.node.test） |
| TS-4-04 | ブログ一覧 | 取得失敗 | Zenn APIエラー | /blogを開く | 空表示でも崩れない（例外にならない） | 自動（zenn.node.test：今回追加） |
| TS-4-05 | ブログ一覧 | 記事0件 | articles欠落 | /blogを開く | 空配列として扱われる | 自動（zenn.node.test：今回追加） |

## 5. About（/about）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-5-01 | About | 表示 | - | /aboutを開く | プロフィール・経歴等が表示される | 自動（integration/about.node.test） |
| TS-5-02 | Aboutタブ | 初期表示 | /about表示直後 | 画面を見る | 経歴タブが選択されている | 自動（about-tabs.node.test） |
| TS-5-03 | Aboutタブ | 切り替え | /about表示中 | タブをクリック | 内容が切り替わる | 自動（E2E about.spec） |
| TS-5-04 | Aboutタブ | VRT | - | 初期表示を撮影 | スクリーンショットと一致する | 自動（browser/aboutTabs） |
| TS-5-05 | 資格一覧 | 表示 | /about表示中 | 資格欄を見る | 資格一覧が表示される | 自動（E2E about.spec） |
| TS-5-06 | パンくず | 単一/複数 | 各ページ | 画面を見る | パンくずが正しく表示される | 自動（breadcrumb.node.test / browser） |

## 6. Contact（/contact）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-6-01 | Contact | 表示 | - | /contactを開く | フォーム各項目が表示される | 自動（integration/contact.node.test / contact-form.node.test） |
| TS-6-02 | Contactフォーム | 必須チェック | フォーム表示中 | 空のまま送信 | エラーメッセージが表示される | 自動（contact-form.node.test） |
| TS-6-03 | Contactフォーム | メール形式チェック | フォーム表示中 | 不正なメールで送信 | エラーになる | 手動確認 |
| TS-6-04 | Contactフォーム | 送信成功 | 正しい入力 | 送信する | 送信完了が表示される（EmailJS） | 自動（E2E contact.spec：ローカル/本番） |
| TS-6-05 | 必須ラベル | 表示 | フォーム表示中 | ラベルを見る | 必須マークが表示される | 自動（common-label.node.test） |

## 7. 管理画面（/admin）

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-7-01 | ログイン | 正常系 | 正しい認証情報 | ログインする | ダッシュボードへ遷移する | 自動（E2E login.spec：ローカル/本番） |
| TS-7-02 | ログイン | 異常系 | 誤った認証情報 | ログインする | エラーになり遷移しない | 手動確認 |
| TS-7-03 | 認可（proxy） | 未ログイン | 未ログイン状態 | /admin/dashboardへアクセス | /adminへリダイレクトされる | 自動（integration/proxy.node.test） |
| TS-7-04 | 認可（proxy） | ログイン済み | ログイン状態 | /admin/dashboardへアクセス | アクセスできる | 自動（integration/proxy.node.test） |
| TS-7-05 | ログアウト | cookie削除 | ログイン状態 | ログアウトする | authクッキーが削除されトップへ遷移する | 自動（cookie-action.node.test：今回復活） |
| TS-7-06 | 編集画面 | 一覧表示 | ログイン状態 | 各編集ページを開く | history/job/license/portfolio/skillの一覧が表示される | 手動確認 |
| TS-7-07 | 編集画面 | 更新 | ログイン状態 | 値を変更して保存 | 保存され公開側に反映される | 手動確認 |
| TS-7-08 | 編集画面 | スキル4分類 | ログイン状態 | front/back/infra/otherを編集 | 各分類が保存できる | 手動確認 |

## 8. API Route（BFF）・データ取得

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-8-01 | BFF histories | 正常/異常 | - | GET /api/histories | 正常レスポンス／エラー時は適切なエラーレスポンス | 自動（api/histories/route.node.test） |
| TS-8-02 | BFF job | 正常/異常 | - | GET /api/job系 | 正常レスポンス／エラー時は適切なエラーレスポンス | 自動（api/job/route.node.test） |
| TS-8-03 | BFF licenses | 正常/異常 | - | GET /api/licenses | 正常レスポンス／エラー時は適切なエラーレスポンス | 自動（api/licenses/route.node.test） |
| TS-8-04 | BFF portfolios | 正常 | - | GET /api/portfolios | 正常レスポンスを返す | 自動（api/portfolios/route.node.test） |
| TS-8-05 | BFF skills/front | 正常/異常 | - | GET /api/skills/front | 正常レスポンス／エラー時は適切なエラーレスポンス | 自動（api/skills/front/route.node.test） |
| TS-8-06 | fetcher | 成功 | API正常 | fetcherを呼ぶ | JSONが返る | 自動（fetcher.node.test） |
| TS-8-07 | fetcher | 404 | 存在しないリソース | fetcherを呼ぶ | ステータス404付きApiRequestError | 自動（fetcher.node.test） |
| TS-8-08 | fetcher | 500 | バックエンド障害 | fetcherを呼ぶ | ステータス500付きエラー | 自動（fetcher.node.test） |
| TS-8-09 | fetcher | ネットワーク障害 | 接続不可 | fetcherを呼ぶ | 503として返る | 自動（fetcher.node.test） |
| TS-8-10 | fetcher | タイムアウト/Abort | 応答なし・中断 | fetcherを呼ぶ | 504として返る | 自動（fetcher.node.test：Abortは今回追加） |
| TS-8-11 | fetcher | API URL未設定 | 環境変数なし | fetcherを呼ぶ | 503として返る | 自動（今回追加） |
| TS-8-12 | fetcher | 不正JSON | HTMLが返る | fetcherを呼ぶ | 502として返る | 自動（今回追加） |
| TS-8-13 | fetcher | エラー本文の切り詰め | 長いエラー本文 | fetcherを呼ぶ | メッセージが500文字程度に切り詰められる | 自動（今回追加） |
| TS-8-14 | fetcher | options上書き | cache/signal指定 | fetcherを呼ぶ | 指定が優先される | 自動（今回追加） |
| TS-8-15 | Zenn取得 | ソート | 複数記事 | fetchZennArticles | 新しい順に返る | 自動（今回追加） |
| TS-8-16 | Zenn取得 | HTTP/ネットワークエラー | API障害 | fetchZennArticles | 空配列が返り例外にならない | 自動（今回追加） |
| TS-8-17 | Zenn取得 | no-store指定 | cache:no-store | fetchZennArticles | そのままfetchに渡る | 自動（今回追加） |
| TS-8-18 | ランダム抽出 | 境界値 | 空配列/count=0/同数 | pickRandomArticles | 空配列・全件が正しく返る | 自動（今回追加） |
| TS-8-19 | 日付整形 | タイムゾーン境界 | UTC深夜・年越し | formatDate | 日本時間の日付で表示される | 自動（date.node.test：今回追加） |
| TS-8-20 | 日付整形 | 不正値 | 不正な文字列 | formatDate | Invalid Dateになる | 自動（今回追加） |

## 9. モック起動・メンテナンス

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-9-01 | モック起動 | 表示 | NEXT_PUBLIC_USE_MOCK=true | pnpm dev:mockで起動 | MSWモックデータで全画面が表示される | 手動確認（E2Eはモック起動で実行） |
| TS-9-02 | モック | スキル表示 | モック起動中 | トップを見る | Neon現行データと同じスキルが表示される | 手動確認 |
| TS-9-03 | メンテナンス | ON | Edge ConfigでON | サイトへアクセス | /maintenanceが表示される | 自動（integration/proxy.node.test） |
| TS-9-04 | メンテナンス | 未設定 | EDGE_CONFIG未設定 | サイトへアクセス | 通常どおり表示される | 自動（integration/proxy.node.test） |
| TS-9-05 | メンテナンス | 取得失敗 | Edge Config障害 | サイトへアクセス | 通常どおり表示される | 自動（integration/proxy.node.test） |

## 10. レスポンシブ・表示全般

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-10-01 | 全体 | PC表示 | PC幅（1024px〜） | 各ページを表示 | レイアウトが崩れない | 手動確認 |
| TS-10-02 | 全体 | SP表示 | SP幅（〜500px） | 各ページを表示 | レイアウトが崩れない・横スクロールしない | 手動確認 |
| TS-10-03 | ヘッダー | VRT | - | 初期表示を撮影 | スクリーンショットと一致する | 自動（browser/header） |
| TS-10-04 | 共通ラベル | VRT | 単一/複数 | 表示を撮影 | スクリーンショットと一致する | 自動（browser/common-label） |
| TS-10-05 | パンくず | VRT | 単一/複数 | 表示を撮影 | スクリーンショットと一致する | 自動（browser/breadcrumb） |
| TS-10-06 | 画像 | 最適化・sizes | 各ページ | 画像を表示 | 表示サイズに合った画像が配信される | 手動確認 |
| TS-10-07 | 下層タイトル | 表示 | 下層ページ | 画面を見る | タイトルが表示される | 自動（lower-title.node.test） |
| TS-10-08 | タイムライン | HTML描画 | bodyにHTML含む | 表示する | HTMLタグが正しく描画される | 自動（timeline.node.test） |

## 11. アクセシビリティ・SEO・計測

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-11-01 | いいね数 | 読み上げ | Blog表示中 | スクリーンリーダー/aria-label確認 | 「いいね N件」と読み上げられる | 自動（home-blog-item.node.test：今回追加） |
| TS-11-02 | メニュー | aria-expanded | SP幅 | メニュー開閉 | aria-expandedが更新される | 自動（header.node.test） |
| TS-11-03 | フォーカス | トラップ | SPメニュー表示中 | Tab移動 | フォーカスがメニュー内を循環する | 自動（header.node.test） |
| TS-11-04 | メタデータ | title/description | 各ページ | headを確認 | タイトル・説明が設定されている | 手動確認 |
| TS-11-05 | OGP | 共有表示 | URLを共有 | SNS等でプレビュー | OGP画像・タイトルが表示される | 手動確認 |
| TS-11-06 | sitemap | 生成 | - | /sitemap.xmlを開く | 各ページURLが含まれる | 手動確認 |
| TS-11-07 | robots | 生成 | - | /robots.txtを開く | クロール設定が返る | 手動確認 |
| TS-11-08 | 計測タグ | GA/Clarity | 本番環境 | トップを表示 | GAとClarityが設定されている | 自動（E2E top.spec：本番のみ） |
| TS-11-09 | パフォーマンス | LCP等 | トップ | 計測する | Navigation TimingとLCPがしきい値内 | 自動（E2E top.perf.spec） |
| TS-11-10 | 設定値 | パス重複なし | - | PATH定義を確認 | 重複がない・管理画面は/admin配下 | 自動（site-config.node.test：今回追加） |
| TS-11-11 | 設定値 | SNSリンク | - | SOCIAL_LINKS確認 | httpsでaltが重複しない | 自動（今回追加） |

## 12. エラー系・その他

| ID | 対象 | 観点 | 前提条件 | 手順 | 期待結果 | 自動化状況 |
|---|---|---|---|---|---|---|
| TS-12-01 | 404 | 存在しないURL | - | /unknownへアクセス | 404ページが表示される | 手動確認 |
| TS-12-02 | API全停止 | フォールバック | Rails API停止 | トップ/Aboutを表示 | 静的フォールバックで表示が維持される | 自動（各フォールバックテスト）＋手動確認 |
| TS-12-03 | モーダル状態 | zustand | - | 初期表示 | モーダルが閉じていると表示される | 自動（zustand-example.node.test） |
| TS-12-04 | モーダル開閉 | bodyクラス | - | Open/CloseModal | modal-openクラスが付け外しされる | 自動（use-modal.node.test） |
| TS-12-05 | プライバシーポリシー | 表示 | - | /privacy-policyを開く | 本文が表示される | 手動確認 |

シナリオ総数: 120件

## 既存テストファイルとの対応表

| テストファイル | 種別 | 対応シナリオ |
|---|---|---|
| `__tests__/unit/home-skills.node.test.tsx` | node | TS-1 スキル表示・空・フォールバック |
| `__tests__/unit/home-blog-item.node.test.tsx`（今回追加） | node | TS-1 Blogプレビュー、TS-11 いいね読み上げ |
| `__tests__/unit/home-portfolio-slide.node.test.tsx` | node | TS-1 ポートフォリオスライド |
| `__tests__/unit/career-history-timeline.node.test.tsx` | node | TS-1 History |
| `__tests__/unit/job-timeline.node.test.tsx` | node | TS-1 職歴 |
| `__tests__/unit/license-list.node.test.tsx` | node | TS-1 資格 |
| `__tests__/unit/skill-element.node.test.tsx` | node | TS-1 スキル要素 |
| `__tests__/unit/header.node.test.tsx` | node | TS-1 ヘッダー、TS-11 aria/フォーカス |
| `__tests__/unit/portfolio-list.node.test.tsx` | node | TS-2 一覧・並び替え・絞り込み |
| `__tests__/integration/portfolios.node.test.tsx` | node | TS-3 Markdown本文・安全性（表示テスト1件はskip中） |
| `__tests__/unit/common-modal.node.test.tsx` | node | TS-3 画像ダイアログ |
| `__tests__/unit/post-navigation.node.test.tsx` | node | TS-3 prev/next |
| `__tests__/integration/blog.node.test.tsx` | node | TS-4 ブログ一覧 |
| `__tests__/unit/zenn.node.test.ts` | node | TS-4 並び順・ランダム、TS-8 Zenn取得・境界値 |
| `__tests__/integration/about.node.test.tsx` / `about-tabs.node.test.tsx` | node | TS-5 About・タブ |
| `__tests__/unit/breadcrumb.node.test.tsx` | node | TS-5 パンくず |
| `__tests__/integration/contact.node.test.tsx` / `contact-form.node.test.tsx` / `common-label.node.test.tsx` | node | TS-6 Contact |
| `__tests__/integration/proxy.node.test.tsx` | node | TS-7 認可、TS-9 メンテナンス |
| `__tests__/hooks/cookie-action.node.test.ts`（今回復活） | node | TS-7 ログアウト |
| `__tests__/api/**/route.node.test.tsx` | node | TS-8 BFF |
| `__tests__/unit/fetcher.node.test.tsx` | node | TS-8 fetcher |
| `__tests__/unit/date.node.test.ts`（今回追加） | node | TS-8 日付整形 |
| `__tests__/unit/site-config.node.test.ts`（今回追加） | node | TS-11 設定値 |
| `__tests__/hooks/use-modal.node.test.tsx` / `use-fadeIn.node.test.tsx` | node | TS-12 モーダル開閉、TS-1 フェードイン |
| `__tests__/unit/timeline.node.test.tsx` / `lower-title.node.test.tsx` | node | TS-10 タイムライン・下層タイトル |
| `components/ui/__tests__/zustand-example.node.test.tsx` | node | TS-12 モーダル状態 |
| `__tests__/browser/*.browser.test.tsx` | browser(VRT) | TS-5/TS-10 VRT |
| `__tests__/e2e/top.spec.ts` / `top.perf.spec.ts` | E2E | TS-1 タイトル・ハンバーガー、TS-11 計測・パフォーマンス |
| `__tests__/e2e/about.spec.ts` | E2E | TS-5 タブ切り替え・資格一覧 |
| `__tests__/e2e/contact.spec.ts` / `login.spec.ts` | E2E | TS-6 送信、TS-7 ログイン |

## 未自動化で優先度が高いもの（今後の候補）

- SP表示の崩れ検知（FVタイトル1行、スライド余白、詳細画像の縦長化）: VRT（browserプロジェクト）への追加が有効
- ポートフォリオ詳細の旧形式本文・404・外部リンク
- 管理画面の編集・保存フロー
- SEO/OGP/sitemapの自動チェック
- `__tests__/integration/portfolios.node.test.tsx` のskip中テスト（Portfolios表示）の復活
