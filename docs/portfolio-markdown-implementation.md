# ポートフォリオ自由形式入稿 実装仕様

## 対象

- 自由形式の Markdown 入稿対象は `/portfolios/[id]` とする。
- `/blog` は従来どおり Zenn の記事一覧・外部リンク表示を維持する。
- 既存ポートフォリオの `about`、`function`、`appeal` は移行期間中も保持する。

## データ構造

Rails の `portfolios` テーブルへ `body_markdown:text` を追加する。本文が空の場合は既存の3セクションを表示し、本文がある場合は Markdown 本文を優先表示する。この方式により既存データを一括変換せずに移行できる。

## 入稿と表示

管理画面のポートフォリオ編集フォームに Markdown テキストエリア、プレビュー、画像選択を追加する。画像はブラウザから S3 互換ストレージへ署名付き URL で直接アップロードし、取得した公開 URL を次の形式で本文へ挿入する。

```markdown
### タイトル

本文

![画像の説明](https://example.com/image.webp)
```

表示では GFM を有効にし、生 HTML を無効化する。リンクと画像は HTTPS、サイト内相対 URL、ページ内リンクだけを許可する。

## バックエンド変更

- `portfolios.body_markdown` の追加マイグレーション
- `PortfoliosController` の Strong Parameters に `body_markdown` を追加
- 最大 100,000 文字のモデルバリデーション
- 更新 API のリクエストテスト追加

## 画像ストレージ環境変数

既存の画像ストレージ設定を共用する。

- `POST_IMAGE_REGION`
- `POST_IMAGE_BUCKET`
- `POST_IMAGE_PUBLIC_URL`
- `POST_IMAGE_ACCESS_KEY_ID`
- `POST_IMAGE_SECRET_ACCESS_KEY`
- `POST_IMAGE_ENDPOINT`（S3 互換サービス利用時のみ）

保存先キーは `portfolios/<uuid>.<extension>` とし、JPEG、PNG、WebP、GIF の5MB以下だけを受け付ける。
