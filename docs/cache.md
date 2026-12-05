# キャッシュ戦略

## 1. 基本方針

公開ページは静的配信とISRを基本とし、表示速度、API負荷、Render停止時の耐障害性を優先する。管理画面、外部記事一覧、Route Handlerはリクエスト時の処理を基本とする。

共通fetcher（`hooks/fetcher.ts`）は、呼び出し側から指定がない場合に`cache: "force-cache"`を使用する。ページ側の`revalidate`、Zenn取得関数の`next.revalidate`、更新後の`revalidatePath()`を組み合わせる。

## 2. ページごとのレンダリング

| 対象 | 実装 | 方針 |
| --- | --- | --- |
| `/` | `force-static`、`revalidate = 3600` | 1時間ごとのISR。API障害時は静的JSONへフォールバック |
| `/about` | `force-static`、`revalidate = 3600` | 1時間ごとのISR。経歴・職歴・資格は障害時に静的JSONを使用 |
| `/portfolios` | `force-static`、`revalidate = 3600` | 1時間ごとのISR。API障害時は一時エラー表示 |
| `/portfolios/[id]` | `force-static`、`dynamicParams = true`、`revalidate = 3600` | ビルド時生成 + 未生成IDの初回アクセス生成 + ISR |
| `/blog` | `force-dynamic`、`noStore()` | リクエストごとにZenn記事とおすすめ記事を生成 |
| `/contact` | Dynamic Rendering | フォームをClient Componentで操作 |
| `/privacy-policy` | `force-static` | 静的配信 |
| `/maintenance` | `force-static` | 静的配信。Proxyからrewrite |
| `/admin/**` | Dynamic Rendering | Cookie、認証、最新データをリクエスト時に扱う |
| `/api/**` | Dynamic Route Handler | Rails APIへのBFF |

ビルド時の最終的な分類は`pnpm build`のRoute一覧で確認する。

## 3. Portfolio詳細の生成

`app/portfolios/[id]/page.tsx`は次の方式を採用する。

1. `generateStaticParams()`がPortfolio一覧を10秒タイムアウト付きで取得する。
2. 取得できたIDはビルド時に事前生成する。
3. Render停止などで取得できない場合は空配列を返し、Vercelビルドを継続する。
4. `dynamicParams = true`により、未生成IDは初回アクセス時に生成する。
5. 生成結果は1時間のISRキャッシュとして利用する。

APIタイムアウトは共通fetcherで55秒、ページの`maxDuration`は60秒としている。

## 4. Zenn記事

`utils/zenn.ts`は呼び出し元によってキャッシュを切り替える。

- トップページ: `next: { revalidate: 60 * 60 * 24 * 30 }`で約30日キャッシュ
- Blogページ: `{ cache: "no-store" }`と`noStore()`で毎回取得
- 取得失敗: エラーをログへ出力し、空配列を返す

Blogページを動的にしている理由は、リロードごとにおすすめ記事をランダム抽出するためである。

## 5. API障害時の扱い

共通fetcherはHTTPステータスとネットワーク障害を区別する。

| 状態 | 扱い |
| --- | --- |
| `404` | 対象データが存在しない。詳細ページで`notFound()`を実行 |
| `500` | Rails APIが返したサーバーエラーを維持 |
| `502` | JSONとして解釈できないレスポンス |
| `503` | API URL未設定、接続失敗などの一時障害 |
| `504` | Abortまたはタイムアウト |

トップとAboutでは、プロフィール、経歴、職歴、資格、スキル、Portfolio一覧の一部に`public/mock/api`の静的JSONをフォールバックとして使用する。Portfolio一覧ページは空の一覧と一時エラーメッセージを表示し、詳細ページの一時障害は`error.tsx`へ委譲する。

## 6. 更新後の再検証

管理画面のServer Actionは更新成功後に`revalidatePath()`を実行する。

| 更新対象 | 現在再検証するパス |
| --- | --- |
| Portfolio | `/admin/edit/portfolio`、`/portfolios`、`/portfolios/[id]` |
| History | `/admin/edit/history` |
| Job | `/admin/edit/job` |
| License | `/admin/edit/license` |
| Skill | `/admin/edit/skill` |

Portfolio以外の更新処理は、現時点では公開ページ`/`と`/about`を直接再検証していない。公開側は最大1時間のISRで反映される。この遅延を許容できなくなった場合は、各更新Actionから公開パスも再検証する。

## 7. 確認方法

Render停止相当の状態は、到達不能なAPI URLを指定して再現できる。

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:9/ \
BASE_API_URL=http://127.0.0.1:9/ \
pnpm build
```

期待結果は、API取得エラーがログに記録されても静的ページ生成とビルドが完了することである。

## 8. 見直し条件

- 更新の即時反映が必要になった場合は、`revalidatePath`またはTagベース再検証を拡張する。
- アクセス数が増えた場合は、BFFとRails APIのキャッシュ境界を再評価する。
- Renderのコールドスタートが継続的にUXへ影響する場合は、常時起動プランまたは別基盤を検討する。
- Next.jsのキャッシュAPIを更新する場合は、`pnpm build`のRoute分類と障害時ビルドを再検証する。
