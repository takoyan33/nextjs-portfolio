# 技術選定理由

## 1. このドキュメントの目的

To You Design Portfolioで採用した技術について、単なる使用技術の一覧ではなく、次の観点を記録する。

- 解決したい要件・課題
- 採用した理由
- 比較した主な選択肢
- 採用によって生じるトレードオフ
- 将来、選定を見直す条件

本プロジェクトは、個人ポートフォリオとしての表示速度と低コスト運用に加え、フロントエンド、API、認証、テスト、監視を一貫して設計・運用することを目的としている。

## 2. 選定方針

技術は新しさだけで選ばず、以下の優先順位で判断した。

1. **利用者にとっての価値**: 表示速度、読みやすさ、レスポンシブ対応を優先する
2. **保守性**: 型、責務分離、自動テスト、ドキュメントにより変更しやすくする
3. **耐障害性**: 外部APIが停止しても、公開ページとデプロイを可能な限り維持する
4. **セキュリティ**: 秘密情報や認証処理をブラウザへ露出させない
5. **運用コスト**: 個人開発のため、無料枠を活用しながら実運用を経験できる構成にする
6. **学習・説明可能性**: 採用理由と制約を説明でき、将来の見直し条件を定義できる技術を選ぶ

## 3. 選定結果の要約

| 領域 | 採用技術 | 主な選定理由 |
| --- | --- | --- |
| Webフレームワーク | Next.js App Router | RSC、Route Handler、SSG/ISR、Vercelとの統合 |
| UI | React + TypeScript | コンポーネント設計、型安全性、エコシステム |
| API | Ruby on Rails API mode | CRUD APIと認証を短期間で一貫して構築できる |
| API境界 | Next.js Route HandlerによるBFF | API URL、認証、エラー処理をサーバー側へ集約できる |
| Database | PostgreSQL on Neon | Railsとの親和性、リレーショナルデータ、無料枠 |
| Frontend hosting | Vercel | Next.jsのビルド、Preview、ISRとの統合 |
| API hosting | Render + Docker | Railsコンテナを低コストで公開でき、環境差を減らせる |
| Styling | SCSS | 既存資産、レスポンシブ設計、細かな表現を管理しやすい |
| Data / State | Server Components、SWR、Zustand | 状態の種類に応じて責務を分けられる |
| Form | React Hook Form + Zod | 再レンダリングを抑えつつ、型と検証ルールを共有できる |
| Test | Vitest、Testing Library、Playwright、MSW | UnitからE2Eまで役割を分け、API非依存で検証できる |
| Quality | OxLint、Oxfmt、Stylelint、TypeScript | 高速な静的検査と一貫したコードスタイル |
| Observability | Pino、New Relic、Clarity、GA/GTM | ログ、性能、エラー、利用行動を異なる観点で把握できる |

## 4. フロントエンド

### 4.1 Next.js App Router

#### 解決したい要件

- SEOが必要な公開ページを高速に表示する
- 制作実績のような更新頻度の低いコンテンツを効率よく配信する
- 管理画面やAPI中継も同じTypeScriptプロジェクト内で管理する
- バックエンド停止時にも公開ページを可能な範囲で維持する

#### 採用理由

- React Server Componentsにより、データ取得とHTML生成をサーバー側へ寄せられる
- ページ単位でStatic Rendering、ISR、Dynamic Renderingを選択できる
- Route HandlerをBFFとして利用できる
- Metadata API、画像最適化、sitemapなど、公開サイトに必要な機能が揃っている
- Vercel上でPreview DeploymentやISRを利用しやすい

#### 比較した選択肢

| 選択肢 | 採用しなかった理由 |
| --- | --- |
| React + Vite SPA | 構成は単純だが、SEO、初期HTML、BFF、ページ単位のキャッシュを別途設計する必要がある |
| Astro | コンテンツ中心のサイトには適するが、React管理画面とBFFを含む構成ではNext.jsに知見があった |
| Nuxt | 実務経験を活かせるが、このプロジェクトではReact/Next.jsの設計と実装を深く検証することを優先した |

#### トレードオフ

- Server ComponentsとClient Componentsの境界を意識する必要がある
- キャッシュの挙動が複雑で、Next.jsの更新に合わせた見直しが必要になる
- Vercelとの統合が強く、他基盤へ移す場合はISRや画像配信の再設計が必要になる

### 4.2 React + TypeScript

Reactは画面を責務ごとのコンポーネントへ分割し、公開画面と管理画面で共通UIを再利用するために採用した。TypeScriptはAPIレスポンス、Props、フォーム値を型で表現し、変更時の影響をコンパイル時に検出するために利用している。

`strict`な型検査だけに依存せず、外部入力にはZodやHTTPステータス判定を組み合わせる。TypeScriptの型は実行時には消えるため、API境界の検証を別途行う必要がある点がトレードオフとなる。

### 4.3 SCSS

#### 採用理由

- BEMを意識した既存スタイルを段階的に整理できる
- 変数、mixin、ネストを使い、レスポンシブ対応と共通スタイルを表現しやすい
- 3D、波形背景、アニメーションなど、独自デザインを細かく制御できる

Tailwind CSSも候補だが、既存SCSS資産の移行コストと、デザイン表現をCSSとして説明しやすいことを優先した。一方で、クラス命名と未使用スタイルの管理が必要になるため、Stylelintと設計ルールで補っている。

## 5. API・バックエンド

### 5.1 Ruby on Rails API mode

#### 採用理由

- Active Record、migration、validation、routingによりCRUD APIを一貫して構築できる
- ポートフォリオ、経歴、スキル、ユーザーといったリレーショナルデータを扱いやすい
- request specによりAPI単位のテストを書きやすい
- フロントエンドとバックエンドを分離し、それぞれを独立してデプロイ・変更できる

#### 比較した選択肢

| 選択肢 | 判断 |
| --- | --- |
| Next.jsのみ | 小規模なら簡潔だが、フロントエンドとAPIを独立して変更・デプロイする目的に合わない |
| Firebase / Supabase | 認証とCRUDを早く作れるが、API・DB・認証を自分で設計する範囲が小さくなる |
| NestJS | TypeScriptで統一できるが、既存のRails知見とCRUD開発速度を優先した |

#### トレードオフ

- FE/BEの2リポジトリと2つのデプロイ先を運用する必要がある
- APIスキーマとTypeScript型の同期は自動化されておらず、変更時に確認が必要になる
- Renderの無料環境ではコールドスタートが発生する

バックエンド実装は[Rails APIリポジトリ](https://github.com/takoyan33/next-portfolio-backend-posgre)を参照する。

### 5.2 Next.js Route HandlerによるBFF

ブラウザは原則としてRails APIを直接呼ばず、`app/api`のRoute Handlerを経由する。

#### 採用理由

- `BASE_API_URL`をクライアントバンドルへ含めずに済む
- 認証Cookie、Authorizationヘッダー、エラー形式をサーバー側で統一できる
- Rails APIの変更をBFFで吸収し、UIへの影響を抑えられる
- ブラウザからRailsへの直接通信を減らし、CORS設定を単純化できる

通信が1段増えるため、直接APIを呼ぶ構成よりレイテンシとVercel Functionsの実行が増える。アクセス量が増えた場合は、BFFが必要な処理と直接配信可能な処理を再分類する。

## 6. データベース・インフラ

### 6.1 PostgreSQL + Neon

#### 採用理由

- Rails/Active Recordとの親和性が高い
- 経歴、制作実績、ユーザーなどの関連と制約をRDBで表現できる
- migrationによってスキーマ変更を履歴管理できる
- Neonの無料枠とscale-to-zeroが個人ポートフォリオのアクセス特性に合う

SQLiteは単一環境では簡単だが、Renderのエフェメラルなファイルシステムと複数環境での運用に適さない。MongoDBは柔軟だが、現状のデータはリレーションと整合性を重視するためPostgreSQLを選択した。

### 6.2 Vercel + Render + Docker

| 技術 | 選定理由 | 制約 |
| --- | --- | --- |
| Vercel | Next.js、Preview Deployment、ISRとの統合 | Functionsの実行時間、プラットフォーム依存 |
| Render | Rails APIをDockerでデプロイでき、無料枠がある | スリープ、コールドスタート、無料枠上限 |
| Docker | Ruby、OSパッケージ、起動方法をコード化できる | イメージビルド時間と設定管理が増える |
| Neon | PostgreSQLを低コストで分離運用できる | scale-to-zero後の初回接続遅延 |

フロントエンドの`package.json`はNode.js 22以上を要求する一方、現在の開発用`Dockerfile.dev`は`node:20-alpine`のため不一致がある。Docker開発環境を利用する前にNode.js 22以上へ揃える必要がある。これは採用方針ではなく、解消すべき現状の技術的負債として扱う。

無料構成はポートフォリオには適するが、常時低遅延、高可用性、重要データを必要とする商用サービス向けではない。詳細は[デプロイガイド](./deploy.md)に記載する。

## 7. キャッシュ・耐障害性

### Static RenderingとISR

更新頻度が低い公開ページは静的配信を基本とし、サーバーとAPIへのリクエスト数を抑えている。制作実績詳細は`generateStaticParams`で事前生成し、未生成IDは初回アクセス時に生成してISRキャッシュする。

### API障害時のフォールバック

Renderが停止または一時的に応答できない場合を考慮し、次の方針を採用した。

- `generateStaticParams`の取得失敗でVercelビルド全体を失敗させない
- `404`と`500/503/504`を区別し、一時障害を存在しないページとして扱わない
- プロフィール、経歴、スキル等は静的JSONをフォールバックとして利用する
- 復旧後はISRまたは管理画面の`revalidatePath`でAPIデータへ戻す

フォールバックデータが一時的に最新でなくなる点はトレードオフである。即時性が必要になった場合はRenderの有料化、キャッシュストア、監視からの再検証などを検討する。

詳細は[キャッシュ戦略](./cache.md)を参照する。

## 8. 状態管理・フォーム

### Server Components / SWR / Zustand

すべての状態を1つのライブラリへ集約せず、性質に応じて使い分けている。

| 状態 | 選択 | 理由 |
| --- | --- | --- |
| 初期表示に必要なサーバーデータ | Server Components | クライアントJavaScriptと追加通信を減らす |
| クライアントで再取得するデータ | SWR | キャッシュ、再検証、通信状態を扱いやすい |
| 複数コンポーネントで共有するUI状態 | Zustand | Contextの多段化を避け、必要な状態だけ購読できる |
| 単一コンポーネント内の状態 | `useState` | 不要なグローバル状態を増やさない |

### React Hook Form + Zod

React Hook Formは入力時の再レンダリングを抑えながらフォーム状態を扱えるため、Zodは検証ルールをスキーマとして定義しTypeScriptの型と連携できるため採用した。ブラウザ側の検証だけを信用せず、外部API側でも入力を検証する必要がある。

## 9. テスト・モック

### テストを役割別に分ける理由

| レイヤー | 技術 | 検証対象 |
| --- | --- | --- |
| Unit | Vitest | 関数、Hook、小さなUIの振る舞い |
| Integration | Vitest + Testing Library | ページと複数コンポーネントの連携 |
| Browser | Vitest Browser | 実ブラウザ上のDOM・イベント |
| E2E | Playwright | 主要導線と画面幅ごとの操作 |
| Component catalog | Storybook | UIの状態確認と独立開発 |
| API mock | MSW | ネットワーク境界を保った成功・異常系 |

Jestも候補だが、Vite/ESMとの親和性と実行速度からVitestを選択した。E2Eだけでは原因特定と実行時間に課題があるため、Unit・Integration・E2Eを重ね、同じ内容を過剰に重複させない方針としている。

MSWは`fetch`自体を置き換えるのではなくネットワーク層で応答するため、実装に近い形でAPIの成功、空データ、エラーを再現できる。

## 10. コード品質・依存関係管理

### pnpm

厳密な依存解決、ディスク使用量、インストール速度を理由にpnpmを採用した。`packageManager`でバージョンを固定し、CIとローカルの差を抑えている。

### OxLint / Oxfmt / Stylelint

- OxLint: TypeScript/JavaScriptを高速に静的検査する
- Oxfmt: フォーマットを自動化し、レビューをロジックへ集中させる
- Stylelint: SCSS固有のルールとプロパティ順を検査する
- TypeScript: 型の不整合をビルド前に検出する

HuskyとCIで検査し、production依存は`pnpm audit --prod --audit-level=high`で監査する。推移依存の修正版が上位パッケージへ反映されていない場合は、影響を確認したうえで`pnpm.overrides`を使用する。

## 11. ログ・監視・アクセス解析

| 技術 | 目的 |
| --- | --- |
| Pino | サーバーログを構造化し、環境ごとに読みやすく出力する |
| New Relic | 本番のエラー、トランザクション、ログを確認する |
| Vercel Speed Insights | 実環境のWebパフォーマンスを把握する |
| Microsoft Clarity | ヒートマップと利用行動からUI改善点を探す |
| GA / GTM | ページ閲覧とCTAイベントを計測する |

複数の計測基盤を入れることでクライアント負荷と管理対象が増えるため、本番環境だけで読み込み、目的の重複がないか定期的に見直す。

## 12. 見直し条件

現在の選定は、個人ポートフォリオと小規模アクセスを前提としている。次の条件が発生した場合は構成を再検討する。

| 条件 | 検討する変更 |
| --- | --- |
| APIのコールドスタートがUXへ継続的に影響する | Renderの有料化、常時起動基盤への移行 |
| 更新頻度やアクセス数が大幅に増える | キャッシュ設計、CDN、DB接続、レート制限の再設計 |
| FE/BE間の型ずれが増える | OpenAPIからTypeScript型とAPIクライアントを自動生成 |
| 画像やファイル投稿が必要になる | S3等のオブジェクトストレージと署名URLを導入 |
| 複数ユーザー・権限が必要になる | 認可モデル、監査ログ、Refresh Tokenを再設計 |
| チーム開発へ移行する | ADR、CODEOWNERS、Preview環境、migration手順を強化 |
| Tailwind等への移行効果がコストを上回る | デザインシステムとSCSS資産を評価して段階移行 |

## 13. 関連資料

- [README](../README.md)
- [設計ドキュメント目次](./documentation-map.md)
- [デプロイガイド](./deploy.md)
- [キャッシュ戦略](./cache.md)
- [API一覧](./api.md)
- [デザインシステム](./design.md)
- [Rails APIリポジトリ](https://github.com/takoyan33/next-portfolio-backend-posgre)
