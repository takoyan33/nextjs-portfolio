# Next.js コーディング規約

## 1. プロジェクト構成

```text
.
├── app/                  # App Router、Route Handler、Server Action
│   ├── (home)/           # トップページ固有のContainer・Section
│   ├── (auth)/admin/     # 認証が必要な管理画面
│   ├── api/              # Rails APIへ中継するBFF
│   └── portfolios/       # Portfolio一覧・詳細
├── components/           # 複数画面で再利用するUI・Layout
├── hooks/                # データ取得・カスタムHook
├── stores/               # Zustand store
├── styles/               # SCSS
├── mocks/                # MSW handler/server
├── public/mock/api/      # API障害時にも使う静的JSON
├── types/                # 共有型定義
├── utils/                # ログ、パス、メタデータ等
└── __tests__/            # Unit、Integration、Browser、E2E
```

ページ固有のUIは対象ルート配下の`_containers`または`sections`へ置き、複数画面で再利用するものは`components`へ置く。

## 2. ファイル・識別子の命名

| 対象 | ルール | 例 |
| --- | --- | --- |
| Componentファイル | kebab-case | `portfolio-list.tsx` |
| Component | PascalCase | `PortfolioList` |
| Hook | `use` + camelCase | `useTabStore`、`useFadeIn` |
| 関数・変数 | camelCase | `fetchPortfolio` |
| 型 | PascalCase | `PortfolioType` |
| SCSS / CSS Module | kebab-case | `timeline.module.scss` |
| Route Handler | `route.ts`または`route.tsx` | `app/api/jobs/route.tsx` |

既存ファイルには大文字を含む名前もある。リネームはimportとテストへの影響を確認し、機能変更と分けて行う。

## 3. Server / Client Component

- データ取得と初期HTML生成はServer Componentを基本とする。
- `useState`、イベントハンドラー、ブラウザAPIが必要な境界だけ`"use client"`を付ける。
- Client Componentへ渡すPropsはserializableな値にする。
- `server-only`を使うモジュールをClient Componentからimportしない。
- Cookie、秘密情報、`BASE_API_URL`はサーバー側だけで扱う。

## 4. データ取得・エラー処理

- 公開画面のRails API取得は`hooks/fetch.ts`と`hooks/fetcher.ts`へ集約する。
- ブラウザからRails APIを直接呼ばず、原則として`app/api`のRoute Handlerを経由する。
- `404`と一時障害（`500/503/504`）を同じ扱いにしない。
- API障害時に静的JSONを使用する場合は、正常時のレスポンス型と表示内容を合わせる。
- 認証が必要な更新はServer ActionでCookieの`auth_token`を扱う。

## 5. TypeScript

- `any`を新規に追加しない。外部入力は`unknown`から絞り込む。
- Props、APIレスポンス、フォーム値に型を付ける。
- 型だけをimportする場合は`import type`を使用する。
- TypeScriptの型は実行時検証にならないため、フォームや外部入力はZod・HTTP判定等でも検証する。
- 型確認は`pnpm typecheck`で行う。

## 6. React

- 配列の`key`には安定したIDを使用する。
- 派生値は可能な限りrender中に計算し、同期のためだけの`useEffect`を増やさない。
- `useEffect`へ直接`async`関数を渡さない。
- アクセシビリティを考慮し、操作要素は`button`、遷移は`Link`を基本とする。
- 画像には用途が分かる`alt`を指定する。装飾画像は空文字を検討する。

## 7. スタイル

- グローバルSCSSは`styles`、Component固有のCSS Moduleは対象Component付近へ置く。
- 既存のBEMベースの命名規則を維持する。
- 色や余白は既存変数・mixinを優先する。
- PCだけでなくSP表示を確認する。
- `pnpm lint:stylelint`でSCSSを検査する。

## 8. ログ

- サーバーログは`utils/logger.ts`のPino loggerを使用する。
- パスワード、JWT、Cookie、個人情報を出力しない。
- `console.log`は一時的な調査用途に限定し、恒常的なログはPinoへ寄せる。
- エラーは処理名や対象パスなど、原因調査に必要な文脈をオブジェクトで付ける。

現在の実装状況と今後の改善点は[ログ設計](./pino.md)を参照する。

## 9. Lint・Format・依存関係

```bash
pnpm format:check
pnpm lint
pnpm lint:stylelint
pnpm typecheck
pnpm audit --prod --audit-level=high
```

- JavaScript / TypeScript: OxLint
- Format: Oxfmt
- SCSS: Stylelint
- Commit hook: Husky
- Commit message: commitlint

Prettierは使用していない。フォーマット設定はOxfmtを基準にする。

## 10. テスト

- 純粋関数・Hook・小さなUI: Unit test
- 複数Componentやページの連携: Integration test
- 実ブラウザのDOM・イベント: Vitest Browser
- 主要な利用者導線: Playwright E2E
- APIの成功・空・異常系: MSW

変更箇所に最も近いテストを実行し、共通処理やルーティング変更では範囲を広げる。

## 11. 最低限の確認

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test --project node
pnpm build
```

画面、スタイル、ブラウザ動作を変更した場合は、必要に応じてStorybook、Vitest Browser、Playwrightも確認する。
