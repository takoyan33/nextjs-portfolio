# 設計ドキュメント目次

本ドキュメントは、本プロジェクトの各種設計資料(フロントエンド・バックエンド・インフラ)への導線をまとめたものです。

最終更新: 2026-12-05

---

## 0. システム全体

| ドキュメント | 配置場所 |
|---|---|
| 技術選定理由 | [technology-decisions.md](./technology-decisions.md) |
| デプロイ・インフラ設計 | [deploy.md](./deploy.md) |
| キャッシュ戦略 | [cache.md](./cache.md) |
| API一覧 | [api.md](./api.md) |
| 開発規約 | [guide.md](./guide.md) |
| ログ設計 | [pino.md](./pino.md) |
| アクセス解析 | [analytics.md](./analytics.md) |
| New Relic | [new-relic.md](./new-relic.md) |

## 1. フロントエンド

| ドキュメント | 配置場所 |
|---|---|
| 画面遷移図 | [Miroボード](https://miro.com/app/board/uXjVHIkuQME=/?share_link_id=612941383020) |
| 画面仕様書 | `docs/frontend/`(パスごとに配置) |
| 画面の流れ | `docs/frontend/mermaid/`(パスごとに配置) |
| デザインシステム | [design.md](./design.md) |
| コンセプト | [concept.md](./concept.md) |
| Portfolio Markdown移行 | [portfolio-markdown-implementation.md](./portfolio-markdown-implementation.md) |

## 2. バックエンド

バックエンドの実装とバックエンド固有の設計資料は、[next-portfolio-backend-posgre](https://github.com/takoyan33/next-portfolio-backend-posgre)で管理する。

| ドキュメント | 配置場所 |
|---|---|
| ER図 | [er_diagram.md](https://github.com/takoyan33/next-portfolio-backend-posgre/blob/main/docs/er_diagram.md) |
| テーブル定義書 | [table.md](https://github.com/takoyan33/next-portfolio-backend-posgre/blob/main/docs/table.md) |
| バックエンドリポジトリ | [next-portfolio-backend-posgre](https://github.com/takoyan33/next-portfolio-backend-posgre) |
| API設計書 | [本リポジトリのapi.md](./api.md) |
| 認証設計書 | [auth_design.md](https://github.com/takoyan33/next-portfolio-backend-posgre/blob/main/docs/auth_design.md) |

## 3. インフラ

| ドキュメント | 配置場所 |
|---|---|
| アーキテクチャ図 | [Miroボード](https://miro.com/app/board/uXjVHIkuQME=/?share_link_id=612941383020)(※画面遷移図と同一ボード内の別フレーム) |
