# ログ設計

## 現在の実装

サーバー側の構造化ログには`utils/logger.ts`のPino loggerを使用する。

| 項目 | 現在の動作 |
| --- | --- |
| ログレベル | `LOG_LEVEL`。未指定時は`info` |
| ローカル開発 | `pino-pretty`で整形。`pnpm dev`と`pnpm dev:mock`も標準出力を整形 |
| Vercel / production | JSON形式で標準出力へ出力 |
| ローカル判定 | `NODE_ENV !== "production"`かつ`VERCEL !== "1"` |

現時点では全処理がPinoへ統一されておらず、`console.warn`、`console.error`、`console.log`も残っている。また、request IDの自動採番・伝播や共通コンテキストの自動付与は未実装である。

## 出力ルール

- 文字列へ値を連結せず、検索対象をオブジェクトとして渡す。
- 処理名は`action`、結果は`status`、処理時間は`durationMs`など、同じ意味のキーを統一する。
- 例外はPinoがシリアライズできるよう`err`キーへ渡す。
- パスワード、JWT、Cookie、認証ヘッダー、EmailJSキー、個人情報、リクエストボディ全体を出力しない。
- Client ComponentからNew Relic向けのサーバーログを直接出さない。

```ts
logger.info({ action: "fetchPortfolios", status: 200, durationMs }, "Portfolio list loaded")
logger.error({ action: "fetchPortfolios", err }, "Portfolio list failed")
```

## ログレベル

| レベル | 用途 |
| --- | --- |
| `debug` | ローカル調査用の詳細情報 |
| `info` | 正常完了、主要な運用イベント |
| `warn` | 一時的なAPI障害、フォールバック、再試行可能な失敗 |
| `error` | リクエストや処理の失敗 |
| `fatal` | プロセス継続が困難な障害 |

## New Relicとの関係

Vercel productionでは、New Relic Node.js agentが標準出力のログとAPM情報を関連付ける。導入条件と環境変数は[New Relic導入手順](./new-relic.md)を参照する。ローカルではagentを起動せず、Pinoの整形ログだけを確認する。

## 今後の改善項目

1. 残存する`console.*`をPinoへ段階的に移行する。
2. Route Handler単位でrequest IDを採番し、Rails APIへ伝播する。
3. `action`、`status`、`durationMs`、`requestId`の共通型を定義する。
4. 認証情報と個人情報のredaction設定をloggerへ追加する。

この節は将来方針であり、現在の実装済み機能を示すものではない。
