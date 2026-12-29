# キャッシュ戦略

## 1. 基本方針

公開ページは静的配信とISRを基本とし、表示速度、API負荷、Render停止時の耐障害性を優先する。管理画面、外部記事一覧、Route Handlerはリクエスト時の処理を基本とする。

共通fetcher（`hooks/fetcher.ts`）は、呼び出し側から指定がない場合に`next: { revalidate: 43200 }`（12時間）＋リソースタグを使用する（`utils/data.ts`の`CACHE_OPTIONS`、`utils/api-cache.ts`）。ページ側の`revalidate`、Zenn取得関数の`next.revalidate`、更新後の`updateTag()`／`revalidatePath()`を組み合わせる。BFFの詳細は「6. BFFキャッシュ」を参照。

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
| `/api/**` | Route Handler（`revalidate = 43200`） | Rails APIへのBFF。上流fetchを12時間＋タグでキャッシュ（下記6） |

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

## 6. BFFキャッシュ

BFF（`app/api/**`のGET全17ルート：一覧9＋詳細8。histories / jobs / licenses / portfolios / profiles / skills/front・back・infra・other）は、共通プロキシ`utils/bff-proxy.ts`経由でRails APIを呼ぶ。

- **キャッシュ時間**: 上流fetchに`next: { revalidate: 43200, tags }`を設定し、12時間キャッシュする（定数`BFF_REVALIDATE_SECONDS`、`utils/api-cache.ts`）。各ルートにも`export const revalidate = 43200`を明記する。`force-dynamic`は付けない（付けるとfetchキャッシュが無効化される）。
- **タグ**: リソースごとに`api:<resource>`（例: `api:portfolios`）、詳細は`api:<resource>:<id>`も付与する。サーバー側fetcherもBFFパスから同じタグを導いて付与する。
- **Cache-Control**: 成功時は`public, max-age=0, s-maxage=43200, stale-while-revalidate=43200`（CDN向け、ブラウザは都度再検証）。エラー時は`no-store`でキャッシュさせない。
- **背景**: 以前はキャッシュなしで毎回Rails（Render）へ往復し、実測約0.8〜1.4秒かかっていた。コンテンツ更新頻度が低いため12時間で問題ないと判断した（2026-12-29）。
- **即時失効**: 管理画面の更新成功時は`utils/admin-api.ts`の`revalidateResource()`が`updateTag()`（一覧・詳細タグ）＋`revalidatePath()`（管理画面・公開ページ・BFFパス）を実行するため、12時間待たずに編集直後から反映が見える。管理画面経由でない直接のDB変更は最大12時間反映されない点に注意。

### デプロイ順序（FE → BE）

BFFキャッシュとJWT転送はフロント（nextjs-portfolio PR #244）、書き込みAPIの認証必須化・register閉鎖・ログインrate limit・エラー形式統一はバックエンド（next-portfolio-backend-posgre PR #20）で対応する。**必ずフロントを先にマージ・デプロイしてからバックエンド**の順にすること。旧バックエンドは`Authorization`ヘッダーを無視するためフロント先行なら無停止だが、逆順だとJWTを送らない旧フロントの管理画面編集が全て401になる。

## 7. 更新後の再検証

管理画面のServer Actionは更新成功後に`updateTag()`（BFFタグの即時失効）と`revalidatePath()`を実行する（上記6）。

| 更新対象 | 現在再検証するパス |
| --- | --- |
| Portfolio | `/admin/edit/portfolio`、`/portfolios`、`/portfolios/[id]` |
| History | `/admin/edit/history` |
| Job | `/admin/edit/job` |
| License | `/admin/edit/license` |
| Skill | `/admin/edit/skill` |

タグ失効によりBFF経由のデータは即時反映される。公開ページ自体のISR（1時間）は`revalidatePath()`の対象パスで再検証される。

## 8. 確認方法

Render停止相当の状態は、到達不能なAPI URLを指定して再現できる。

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:9/ \
BASE_API_URL=http://127.0.0.1:9/ \
pnpm build
```

期待結果は、API取得エラーがログに記録されても静的ページ生成とビルドが完了することである。

## 9. 見直し条件

- 更新の即時反映が必要になった場合は、`revalidatePath`またはTagベース再検証を拡張する。
- アクセス数が増えた場合は、BFFとRails APIのキャッシュ境界を再評価する。
- Renderのコールドスタートが継続的にUXへ影響する場合は、常時起動プランまたは別基盤を検討する。
- Next.jsのキャッシュAPIを更新する場合は、`pnpm build`のRoute分類と障害時ビルドを再検証する。
