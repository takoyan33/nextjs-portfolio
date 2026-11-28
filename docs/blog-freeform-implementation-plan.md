# ブログ自由形式化 実装計画

## 目的と前提

管理画面から、見出し・段落・箇条書き・リンク・コード・画像を好きな順番と回数で組み合わせて入稿し、サイト内の `/blog/[slug]` で公開する。本文の保存形式は Markdown とする。「自由形式」は任意の HTML/JavaScript の実行を意味しない。既存の Zenn 記事は残し、自前記事と一覧で共存させる。本文中の画像は複数枚対応し、URL 貼り付けとファイルアップロードの両方を想定する。

### 入稿イメージ

```md
### タイトル

![画面1の説明](https://images.example.com/posts/scene-1.webp)
![画面2の説明](https://images.example.com/posts/scene-2.webp)

画像についての文章をここに記入します。

### 次のタイトル

本文、リスト、コードブロックなどを続けられます。
```

見出しや画像は固定の入力欄に分けず、ひとつの本文エディタ内で自由に追加・並べ替えする。記事タイトルは一覧・SEO 用の独立した項目として持ち、上記 `### タイトル` は本文内の見出しとする。`cover_image_url` は一覧用であり、本文画像とは別に扱う。

## 現状

- `app/blog/page.tsx` と `app/(home)/_containers/home-blog/index.tsx` は `utils/zenn.ts` から Zenn API の記事のみ取得する。カードは Zenn 外部リンクへ遷移する。
- Rails 本体は `/Users/abeshmupeii/Desktop/01_engineer/03_Rails/next-portfolio-backend-posgre`。既存の `posts` は `title` だけを保持し、入稿 API はなかった。
- Next.js の `/api/*` は Rails API へのプロキシ、管理画面の更新は Server Action と `auth_token` Cookie を使う構成。

## データ・API 契約（先に確定）

自前記事の公開 API と管理 API を分ける。公開 API は公開済み記事だけ返し、下書きを URL 推測で取得できないようにする。

| 用途 | Rails API | 内容 |
| --- | --- | --- |
| 公開一覧 | `GET /api/v1/posts` | `published` のみ。新しい順。ページングと総件数を返す |
| 公開詳細 | `GET /api/v1/posts/:slug` | 公開済み記事の詳細。未公開・不存在は 404 |
| 管理一覧 | `GET /api/v1/admin/posts` | 下書きを含む一覧。認証必須 |
| 管理作成 | `POST /api/v1/admin/posts` | 下書きとして作成。認証必須 |
| 管理更新 | `PATCH /api/v1/admin/posts/:id` | 本文・メタ情報の編集。認証必須 |
| 本文画像アップロード | Next.js Server Action | 認証を確認して S3 互換ストレージへの署名付き PUT URL を返す |
| 公開状態変更 | `PATCH /api/v1/admin/posts/:id` | `status` を `draft` / `published` に変更。認証必須 |

記事の項目は `id`, `slug`, `title`, `summary`, `body_markdown`, `cover_image_url`, `status`, `published_at`, `created_at`, `updated_at`。公開一覧では本文全文を返さず、詳細のみ `body_markdown` を返す。API の JSON 形状は `{ data, meta }` に統一し、失敗時は適切な HTTP ステータスとエラー内容を返す。Zenn と統合するフロント側の表示型には `source: "own" | "zenn"`、遷移先、公開日時、タイトル、要約を持たせる。

## BE（Rails API / Render + Neon）

1. 新規 migration で `posts` に上記カラムを追加する。`slug` は一意 index、`status` は初期値 `draft`、`published_at` は nullable。既存行があれば下書きとして扱い、slug を埋めてから一意制約を適用する。既存 migration は書き換えない。
2. `Post` に title・slug・本文の長さ、slug 形式、一意性、公開時の必須項目を検証する。公開日時は初回公開時に設定し、再編集で不用意に変えない。本文や要約にはサイズ上限を設ける。
3. `PostsController` の公開 index/show を実装し、下書きを除外する。ページング、安定したソート、404、JSON の出力項目を定義する。現行の create/update/destroy が routes にない状態も整理する。
4. 管理用 posts controller と routes を追加し、既存 JWT 検証処理で全操作を認証する。公開 API に管理更新を混在させない。認証失敗は 401、入力不正は 422 を返す。
5. 本文画像は複数枚アップロードできるようにする。署名付き URL は Next.js Server Action で発行し、画像本体はブラウザから永続オブジェクトストレージへ直接保存する。Render の一時ファイル領域や Neon の `posts` カラムへ画像バイナリを保存しない。ストレージと公開 URL の方式、不要画像の削除タイミングは実装前に確定する。
6. `body_markdown` には画像参照を通常の Markdown として保存する。アップロード画像と記事の対応・未参照画像の削除は後続課題。画像アップロードは管理者だけに許可し、形式不正・サイズ超過を拒否する。
7. request spec / model spec で下書き非公開、作成・更新・公開・再下書き化、slug 重複、認証、ページング、複数画像の保存・参照、不正 Markdown/URL、既存データ移行を確認する。Neon に migration を適用する前にバックアップとロールバック手順を用意する。

## FE（Next.js / Vercel）

1. `/api/posts` と `/api/posts/[slug]` の公開 Route Handler、管理側の Server Action/API 呼び出しを追加する。Rails のエラーや HTTP ステータスを適切に伝播し、BE URL とトークンをブラウザに公開しない。
2. `/admin/edit/blog` に一覧・新規作成、`/admin/edit/blog/[id]` に編集画面を追加する。タイトル・slug・要約・本文・カバー画像 URL・公開状態を編集できるようにする。本文エディタでは見出し・画像・文章を任意順に入力し、画像ボタンまたはファイル選択で複数画像をアップロードして、返された URL をカーソル位置に `![代替テキスト](URL)` として挿入する。プレビュー、代替テキスト、アップロード失敗・未保存変更の注意、保存結果の表示を設ける。
3. `/blog/[slug]` を追加し、サーバーで記事を取得して Markdown を安全に描画する。連続した画像、段落との混在、PC/SP での画像サイズを確認する。生 HTML は無効化するか明示的にサニタイズし、リンク・画像 URL の許可条件を設ける。コードブロックや見出しのスタイル、404、OG/meta title・description を実装する。
4. `/blog` の Zenn 記事と自前記事を共通カード型へ変換し、公開日時の降順で統合する。Zenn は外部リンク、自前記事は内部リンク。おすすめ欄とページネーションは統合後の記事数を基準にする。Zenn API 失敗時も自前記事を表示する。
5. トップのブログ欄も同じ統合データを使う。公開記事の追加・更新・非公開切替後は一覧、詳細、トップ、サイトマップのキャッシュを再検証する。`/blog/[slug]` を sitemap に含める。
6. 一覧・詳細・管理入稿について、空状態、Zenn 障害、下書きアクセス、XSS となる本文、公開切替、ページングのテストを追加する。PC/SP の表示も確認する。

## 実装順と完了条件

1. API 契約・slug と画像 URL の方針を確定。
2. BE migration、モデル、公開/管理 API、認証、spec を実装。
3. FE の API 接続、管理入稿、詳細画面、一覧/トップ統合を実装。
4. 開発環境で入稿→下書き保存→プレビュー→公開→詳細表示→非公開の一連の操作を検証。
5. Neon migration 後に Render と Vercel をデプロイし、公開記事のみ外部から閲覧できること、既存 Zenn 記事が従来どおり開けることを確認。

完了条件は、管理者が自由な Markdown 本文を入稿・編集・公開できること、閲覧者が公開記事をサイト内で読めること、下書きと危険な HTML/URL が公開されないこと、Zenn 記事とトップ欄が機能すること。

## 実装時の構成メモ

画像アップロード用の署名付き URL は Next.js Server Action で発行する。Vercel に `POST_IMAGE_REGION`、`POST_IMAGE_BUCKET`、`POST_IMAGE_PUBLIC_URL`、`POST_IMAGE_ACCESS_KEY_ID`、`POST_IMAGE_SECRET_ACCESS_KEY` を設定し、S3 互換ストレージなら `POST_IMAGE_ENDPOINT` も設定する。バケットには Production サイトからの `PUT` を許す CORS と、公開 URL からの `GET` を設定する。Rails の画像用 gem は追加せず、Rails API は Markdown 内の画像 URL を保存する。
