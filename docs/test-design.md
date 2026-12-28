# テスト設計

to-you-design（nextjs-portfolio）のテスト設計ドキュメント。テストのレイヤー構成、使用ツール、実行方法、追加時のガイドラインをまとめる。

- 作成日: 2026-12-28
- 対象範囲: 単体テスト / コンポーネントテスト / APIルートテスト / ブラウザVRT / E2E / 静的チェック（型・Lint）
- 関連ドキュメント: [test-scenarios.md](./test-scenarios.md)（サイト全体120シナリオの網羅一覧と自動化状況。本書は「どうテストするか」の設計、シナリオ一覧は「何をテストするか」の網羅）

> **未マージPRによる変更について**
> 本書は PR #241（Vitest 5.1.2 + happy-dom 移行）マージ後の構成を基準に書いている。main（2026-12-28時点）は Vitest 4系 + jsdom で、プロジェクト分割も `browser` / `node` の2つ。差分は各節に「PR #241で変更」と明記した。
> また PR #240（メジャーアップデート）で Storybook 10 → 11、MSW 2 → 3、jest-dom 6 → 8 等の更新が予定されている。バージョン表は PR #241 時点の値で、#240 マージ後に読み替えること。

## 1. テスト戦略の全体像

### 1.1 方針

- **速いテストを厚く、遅いテストを薄く**（テストピラミッド）。ロジックとコンポーネントは Vitest で網羅し、実ブラウザが必要な見た目は VRT、ページ遷移を伴う主要導線だけ E2E で押さえる
- **DOMが不要なテストにDOM環境を持ち込まない**。純ロジック・APIルートは node 環境で実行し、環境構築コストを削る（PR #241でプロジェクト分割。計測では約18%短縮）
- **外部APIに依存しない**。Rails API（Neon）や Zenn API への通信は MSW / `vi.stubGlobal` でモックし、ネットワーク状態で結果が変わらないようにする
- **API失敗時のフォールバックを仕様としてテストする**。本サイトは API 取得失敗時に静的フォールバック（`public/mock/api/*.json`）を表示する仕様のため、異常系テストは「例外になる」ではなく「フォールバックが表示される」を期待値とする
- **見た目の回帰はスクリーンショットで検知する**。ただし参照画像は OS 依存（darwin）のため、更新手順を固定する（§5）

### 1.2 レイヤー構成

| レイヤー                            | プロジェクト / 実行系                                | 対象                                                   | ファイル数（目安）   | 目的                                         |
| ----------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ | -------------------- | -------------------------------------------- |
| 単体（純ロジック）                  | Vitest `node` プロジェクト（node環境）               | utils、APIルート、proxy、fetcher、日付・設定・Zenn取得 | 11ファイル           | ロジックの正しさ、境界値・異常系             |
| コンポーネント / インテグレーション | Vitest `dom` プロジェクト（happy-dom）               | コンポーネント、hooks、ページ単位の描画                | 25ファイル           | 表示・操作・状態遷移                         |
| ブラウザVRT                         | Vitest `browser` プロジェクト（Playwright provider） | 主要UI部品の見た目                                     | 4ファイル / 6テスト  | スクリーンショット比較による見た目の回帰検知 |
| E2E                                 | Playwright Test                                      | トップ・About・Contact・ログイン等の導線               | 5ファイル / 11テスト | 実ブラウザでのページ遷移・表示確認           |
| 静的チェック                        | TypeScript（strict）/ oxlint / oxfmt / stylelint     | 全コード                                               | -                    | 型・規約・整形の担保                         |

単体+コンポーネントは合計36ファイル / 116テスト（1 skipped）で、`pnpm test:node` でまとめて実行する。

### 1.3 ディレクトリ構成

```text
__tests__/
├── unit/         # コンポーネント・純ロジックの単体テスト（*.node.test.{ts,tsx}）
├── hooks/        # カスタムhooksのテスト
├── api/          # APIルート（BFF）のテスト
├── integration/  # ページ単位・proxyのテスト
├── browser/      # ブラウザVRT（*.browser.test.tsx）
│   └── __screenshots__/  # VRT参照画像（darwin）
├── e2e/          # Playwright E2E（*.spec.ts）
└── utils/        # テスト用ヘルパー
mocks/            # MSWハンドラー（handlers.ts / server.ts / browser.ts）
setupTests.js         # domプロジェクト用セットアップ
setupTests.node.ts    # nodeプロジェクト用セットアップ（PR #241で追加）
setupTests.browser.ts # browserプロジェクト用セットアップ
vitest.config.mts     # Vitest設定（プロジェクト分割）
playwright.config.ts  # E2E設定
```

## 2. 使用ツール一覧

バージョンは PR #241 時点（`package.json` の指定値）。

| ツール                                       | バージョン                  | 役割                                                                     |
| -------------------------------------------- | --------------------------- | ------------------------------------------------------------------------ |
| Vitest                                       | ^5.1.2（mainは4系）         | テストランナー。プロジェクト分割（browser/dom/node）、モック、カバレッジ |
| @vitest/browser / @vitest/browser-playwright | ^5.1.2                      | ブラウザモード実行と Playwright provider                                 |
| @vitest/coverage-v8                          | ^5.1.2                      | カバレッジ計測（v8）                                                     |
| @vitest/ui                                   | ^5.1.2                      | テスト結果のWeb UI                                                       |
| vitest-browser-react                         | ^2.3.0                      | ブラウザモードでの React レンダリング                                    |
| happy-dom                                    | ^21.0.4（PR #241で追加）    | domプロジェクトのDOM環境。jsdomから移行                                  |
| Playwright / @playwright/test                | ^1.57.0                     | E2E実行、ブラウザVRTの実ブラウザ                                         |
| Testing Library（react / dom / user-event）  | ^16.0.1 / ^10.4.0 / ^14.6.1 | コンポーネント描画・クエリ・ユーザー操作                                 |
| @testing-library/jest-dom                    | ^6.8.0（PR #240で8へ）      | DOM向けマッチャー（`toBeInTheDocument` 等）                              |
| MSW                                          | ^2.11.2（PR #240で3へ）     | APIモック。テスト用サーバーと開発用ブラウザモックを共用                  |
| Storybook                                    | ^10.3.3（PR #240で11へ）    | コンポーネントカタログ。addon-vitest / addon-a11y 併用                   |
| TypeScript                                   | ^5.9.3（PR #240で7へ）      | 型チェック。`strict: true`（PR #238で有効化）                            |
| oxlint / oxfmt                               | ^1.46.0 / ^0.33.0           | Lint（警告0を強制）とフォーマット                                        |
| stylelint                                    | ^16.8.2（PR #240で18へ）    | SCSSのLint                                                               |
| Node.js                                      | 24.x（CI / engines / .nvmrc）    | 実行環境。Vitest 5 の要件（^22.12 \|\| ^24 \|\| >=26）を満たす           |
| pnpm                                         | 10.0.0                      | パッケージマネージャ                                                     |

補足:

- Storybook の addon-vitest は 10系だと peer が vitest ^3 \|\| ^4 のため、Vitest 5 と組み合わせると unmet peer 警告が出る。Storybook 11（PR #240）で解消する
- パフォーマンス計測用に Artillery（`pnpm perf:api`）と Unlighthouse（`pnpm unlighthouse`）も入っているが、通常のテスト実行には含めない

## 3. 単体テスト（node / dom プロジェクト）

### 3.1 プロジェクト分割（PR #241で変更）

`vitest.config.mts` で3プロジェクトに分割している。

| プロジェクト | 環境                               | include                                                           | setupFiles              | pool    |
| ------------ | ---------------------------------- | ----------------------------------------------------------------- | ----------------------- | ------- |
| `browser`    | happy-dom + 実ブラウザ（Chromium） | `**/*.browser.test.tsx`                                           | `setupTests.browser.ts` | 既定    |
| `dom`        | happy-dom                          | `**/*.node.test.{ts,tsx}`（node対象を除く）                       | `setupTests.js`         | threads |
| `node`       | node（DOMなし）                    | APIルート、proxy、fetcher、date、site-config、zenn、cookie-action | `setupTests.node.ts`    | threads |

- main（PR #241マージ前）は `browser` / `node` の2プロジェクトで、node側は jsdom 環境・pool既定（forks）
- DOM不要なファイルを node 環境へ分離し、pool を threads に変えることで、nodeテスト全体で約23%短縮した（計測条件と数値は PR #241 本文参照）
- `vmThreads` は DOM テストがスイート失敗になるため不採用
- 共通設定: `globals: true`、エイリアス `@` / `hooks`、`BASE_API_URL` / `NEXT_PUBLIC_API_URL` は `http://localhost:3001/` に固定、Server Component 対応として `server.deps.inline: ["server-only"]`

### 3.2 命名規則と配置

- 単体・コンポーネント・API・インテグレーション: `*.node.test.ts` / `*.node.test.tsx`（拡張子でプロジェクトが決まる。`.txt` 等にすると実行されないので注意）
- ブラウザVRT: `*.browser.test.tsx`
- E2E: `*.spec.ts`（`__tests__/e2e/` 配下のみ）
- 配置は対象の種類で分ける: 純ロジック・コンポーネントは `unit/`、hooks は `hooks/`、APIルートは `api/`（ルート構成をミラー）、ページ単位は `integration/`
- DOM不要な純ロジックを新規追加した場合は、`vitest.config.mts` の node プロジェクト include と dom プロジェクト exclude の両方に追記して node 環境で実行させる

### 3.3 セットアップとモック方針

`setupTests.js`（domプロジェクト）で全体に適用しているもの:

- `@testing-library/jest-dom/vitest` のマッチャー登録
- MSWサーバー起動（`beforeAll` で listen、`afterEach` で resetHandlers、`afterAll` で close）
- `server-only` のモック
- `IntersectionObserver` のモック
- `next/navigation` のモック（useRouter / usePathname / useSearchParams）
- `next/image` のモック（通常の `img` として描画）

`setupTests.node.ts`（nodeプロジェクト）は `server-only` モックのみの最小構成。DOM前提のセットアップを持ち込まない。

モックの方針:

- **API通信は MSW でモックする**。ハンドラーは `mocks/handlers.ts` に集約し、開発時のモック起動（`pnpm dev:mock`、`NEXT_PUBLIC_USE_MOCK=true`）と共用する。テスト固有のレスポンスが必要な場合は `server.use()` で上書きし、`afterEach` の resetHandlers で戻す
- **`fetch` 自体の差し替えは `vi.stubGlobal("fetch", ...)` を使う**。happy-dom では `global.fetch = ...` が読み取り専用で例外になる（PR #241で追随済み）
- **NextRequest の cookie は `request.cookies.set()` で明示設定する**。happy-dom 環境では cookie ヘッダの解析が効かない場合がある
- 重い依存（Three.js、Swiper 等）は、テストで実物が不要ならモック化して import コストを削る。Swiper 14（PR #240）では matchMedia モックが必要になった
- モックの呼び出し回数に依存するテストは、Vitest 5 のモッククリア既定化の影響を受けるため、テスト内で明示的にリセット・設定する

### 3.4 コンポーネントテスト

- Testing Library で描画し、ロール・ラベル・テキストなどユーザー視点のクエリを優先する（`getByRole`、`getByLabelText`、`getByText`）。`data-testid` は VRT の対象特定など、他に手段がない場合に限る
- 操作は `@testing-library/user-event` を使う
- Server Component は async コンポーネントとして直接 await して描画する。データ取得は MSW 経由でモックする
- 表示分岐（0件・空・API失敗時フォールバック・境界値）を必ず含める。例: スキル0件で崩れない、いいね数0で「♡0」、API例外時に静的フォールバック表示

### 3.5 APIルートテスト

- `__tests__/api/` にルート構成をミラーして配置し、Route Handler を直接呼び出してレスポンス（ステータス・JSON）を検証する
- BFF（`app/api` の Route Handler が Rails API を中継）の正常系に加え、異常系を網羅する: 上流エラー、不正JSON、タイムアウト（AbortError）、API URL未設定など。fetcher のテストでは 503 / 502 / 504 の出し分けを検証している
- DOM不要のため node 環境で実行する

## 4. ブラウザVRT

- `@vitest/browser` + Playwright provider（Chromium、headless）で実ブラウザ描画し、`toMatchScreenshot` で参照画像と比較する
- viewport は 414×896（SP想定）、deviceScaleFactor 1、比較閾値 threshold 0.2
- 対象は AboutTabs / Breadcrumb / CommonLabel / Header の4ファイル6テスト。見た目が変わりやすい共通部品を中心に、必要に応じて追加する
- 参照画像は `__tests__/browser/__screenshots__/<テストファイル名>/*-chromium-darwin.png` に置く

### 参照画像の更新手順

```sh
# 初回のみ: ブラウザをインストール
pnpm exec playwright install chromium

# 参照画像を再生成（Macで実行すること）
pnpm exec vitest run --project browser -u

# 再生成後に通常実行で通ることを確認
pnpm exec vitest run --project browser
```

注意点:

- **参照画像は darwin（Mac）用**。Linux で生成すると `*-chromium-linux.png` になり、Mac の参照とは別物になる。更新は Mac で行い、生成された PNG をコミットする
- **Vitest 5 で撮影スケールが変わった**。Vitest 4 は縮小スケール（参照幅333px）、Vitest 5 は真のCSSサイズ（viewportどおり414px）で撮影する。PR #241 で旧参照画像6件を削除済みのため、マージ後に Mac で再生成が必要。寸法が約1.24倍になるのは仕様変更で、UIの崩れではない
- 意図しない見た目変更を参照更新で握りつぶさない。差分が出たら、まず実表示が正しいか確認してから `-u` を実行する
- 失敗時の実画像は `.vitest/attachments/` に出力される（`.gitignore` 済み。Vitest 5 で `.vitest-attachments/` から移動）

## 5. E2Eテスト（Playwright）

- `playwright.config.ts`: testDir は `__tests__/e2e`、fullyParallel、CI では retries 2 / workers 1、trace は on-first-retry、reporter は html
- ブラウザは Chromium / Firefox / WebKit の3プロジェクト（Desktop デバイス設定）
- webServer として `pnpm dev:mock`（MSWモック起動、port 3000）を自動起動し、既存サーバーがあれば再利用する。本番APIに依存しない
- 対象シナリオ: トップ表示、About、Contact、ログイン、トップのパフォーマンス（top.perf.spec.ts）の5ファイル11テスト
- E2E は重いため、主要導線の疎通確認に絞る。細かい表示・分岐は単体・コンポーネントテストで担保する

```sh
pnpm playwright:install  # 初回のみ: ブラウザインストール
pnpm playwright          # E2E実行
pnpm playwright:ui       # UIモードで実行・デバッグ
```

## 6. 実行コマンド一覧

| コマンド                                    | 内容                                                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `pnpm test:node`                            | 単体+コンポーネント（dom + node プロジェクト）を1回実行。日常の確認とCI用                             |
| `pnpm test`                                 | Vitest 全プロジェクトを watch モードで実行（browser含む。Chromium未導入だとブラウザ側がエラーになる） |
| `pnpm test:watch`                           | watch モードで実行                                                                                    |
| `pnpm exec vitest run --project browser`    | ブラウザVRTのみ実行                                                                                   |
| `pnpm exec vitest run --project browser -u` | VRT参照画像を再生成（Macで実行）                                                                      |
| `pnpm test:coverage`                        | カバレッジ付きで実行（v8）                                                                            |
| `pnpm playwright`                           | E2E実行                                                                                               |
| `pnpm playwright:ui`                        | E2EをUIモードで実行                                                                                   |
| `pnpm typecheck`                            | `next typegen` + `tsc --noEmit`（strict）                                                             |
| `pnpm lint`                                 | oxlint（`--deny-warnings`、警告0必須）                                                                |
| `pnpm format:check`                         | oxfmt による整形チェック                                                                              |
| `pnpm lint:stylelint`                       | SCSSのLint                                                                                            |
| `pnpm dev:mock`                             | MSWモックで開発サーバー起動（E2Eの前提でもある）                                                      |
| `pnpm storybook`                            | Storybook 起動（port 6006）                                                                           |

単一ファイルだけ回す場合は `pnpm exec vitest run --project dom __tests__/unit/xxx.node.test.tsx` のようにパスを指定する。

## 7. CIでの実行状況と今後の計画

### 7.1 現在のCI

| ワークフロー                                    | ジョブ            | 内容                                             |
| ----------------------------------------------- | ----------------- | ------------------------------------------------ |
| continuous-integration.yml（push / PR to main） | format            | `pnpm format:check`                              |
| 同上                                            | lint              | `pnpm lint`（警告0）                             |
| 同上                                            | react-doctor      | React Doctor 診断（continue-on-error）           |
| security.yml（PR / 週次 / 手動）                | pnpm audit        | 本番依存 high 以上で失敗。開発依存は情報表示のみ |
| 同上                                            | Dependency review | PRで追加・更新された依存の脆弱性検査             |

**テストはまだCIで実行されていない**。これが過去に node テスト4件が落ちたまま残っていた原因のため、テストジョブ追加を計画している。

### 7.2 計画: テストジョブ追加とシャーディング

- CI に `test` ジョブを追加し、`pnpm test:node`（dom + node プロジェクト）を PR ごとに実行する
- さらに matrix 3分割のシャーディング（`--shard=i/3`、fail-fast: false）で並列実行し、CI時間を短縮する。ローカルで各シャード10ファイルずつ・合計73テストに分割されることは確認済み
- workflow ファイルは GitHub App の workflows 権限不足でこちらから push できないため、差分パッチを用意してある。PR #241（`test:node` スクリプト入り）マージ後に、リポジトリルートで適用して push する

```sh
git apply ci-test-job-shard.patch
git add .github/workflows/continuous-integration.yml
git commit -m "ci: nodeテストをシャーディングして実行する"
git push
```

- ブラウザVRTとE2Eは、参照画像の OS 依存（darwin）と実行時間の都合で、CI投入は別途検討する。投入する場合は Linux 用参照画像の用意か、macOS ランナーの利用を判断する

## 8. テスト追加時のガイドライン

### 8.1 どこに何を書くか

| 対象                      | 書く場所                                                       | 環境               |
| ------------------------- | -------------------------------------------------------------- | ------------------ |
| 純粋な関数・utils・設定値 | `__tests__/unit/*.node.test.ts`                                | node（config追記） |
| APIルート（BFF）・proxy   | `__tests__/api/` / `__tests__/integration/proxy.node.test.tsx` | node               |
| コンポーネント・hooks     | `__tests__/unit/` / `__tests__/hooks/`（`*.node.test.tsx`）    | dom（happy-dom）   |
| ページ単位の描画・統合    | `__tests__/integration/`                                       | dom                |
| 共通部品の見た目          | `__tests__/browser/*.browser.test.tsx`                         | browser（VRT）     |
| ページ遷移を伴う導線      | `__tests__/e2e/*.spec.ts`                                      | Playwright         |

迷ったら「DOMが要るか」「実ブラウザが要るか」「ページ遷移が要るか」の順で判断し、最も軽いレイヤーに置く。

### 8.2 ケース設計

- 正常系だけでなく、**境界値と異常系を必ず含める**: 0件・空配列・undefined/null、大きい値、日付の境界（UTC深夜・年越し・ゼロ埋め）、APIエラー・不正レスポンス・タイムアウト
- API失敗時は「フォールバック表示」を期待値にする（§1.1）
- シナリオの網羅は [test-scenarios.md](./test-scenarios.md) を参照し、新規シナリオを足したら自動化状況も更新する

### 8.3 flaky回避

- 実ネットワーク・実時刻・乱数に依存しない。APIは MSW / stubGlobal、時刻は固定値かモック、ランダム抽出は境界値で検証する
- `await` 忘れの非同期アサーションは Vitest 5 で失敗になる。`resolves` / `rejects` は必ず await する
- pool は threads のため、グローバル状態を汚すテストは後始末をする（`vi.stubGlobal` の解除、ハンドラーのリセット等）。テスト間の順序依存を作らない
- VRT はフォント・画像読み込み完了後に撮影される前提を確認し、アニメーションで不安定な要素は対象から外すか固定する
- E2E は `waitForTimeout` の固定待ちを使わず、要素の表示待ち（auto-waiting）に寄せる

### 8.4 追加時のチェックリスト

- [ ] ファイル名の拡張子が正しいか（`*.node.test.{ts,tsx}` / `*.browser.test.tsx` / `*.spec.ts`）
- [ ] DOM不要なら node プロジェクトへ振り分けたか（config の include/exclude 両方）
- [ ] 境界値・異常系ケースを含めたか
- [ ] `pnpm test:node` が通るか（VRT/E2E追加時は各コマンドも）
- [ ] `pnpm typecheck` / `pnpm lint` / `pnpm format:check` が通るか
- [ ] test-scenarios.md の自動化状況を更新したか
