import { http, HttpResponse } from "msw"

export const handlers = [
  // 資格データのモック
  http.get(`*/api/licenses`, () => {
    console.log("📡 Mock hit: GET /api/portfolios")
    return HttpResponse.json({
      data: [
        {
          id: "1",
          date: "2020年03月01日",
          title: "AWS認定ソリューションアーキテクト",
        },
        { id: "2", date: "2020年03月01日", title: "AWS認定デベロッパー" },
        {
          id: "3",
          date: "2020年03月01日",
          title: "AWS認定SysOpsアドミニストレーター",
        },
      ],
    })
  }),
  // 職歴データのモック
  http.get(`*/api/jobs`, () => {
    console.log("📡 Mock hit: GET /api/portfolios")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          title: "フロントエンドエンジニア",
          date: "2020年03月01日",
          body: "React/Next.jsを使用したWebアプリケーション開発に従事",
        },
        {
          id: 2,
          title: "フルスタックエンジニア",
          date: "2020年03月01日",
          body: "フロントエンドとバックエンドの両方を担当し、システム全体の設計・開発を実施",
        },
      ],
    })
  }),
  // 経歴データのモック
  http.get(`*/api/histories`, () => {
    console.log("📡 Mock hit: GET /api/histories")
    return HttpResponse.json({
      data: [
        {
          id: "1",
          title: "大学卒業",
          date: "2020年03月01日",
          body: "情報工学専攻でコンピュータサイエンスの基礎を学ぶ",
        },
        {
          id: "2",
          title: "IT企業入社",
          date: "2020年03月01日",
          body: "新卒としてWeb開発会社に入社し、エンジニアとしてのキャリアをスタート",
        },
      ],
    })
  }),
  // スキルデータのモック
  http.get(`*/api/skills/front`, () => {
    console.log("📡 Mock hit: GET /api/skills/front")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          name: "HTML",
          rank: "★★★★",
          tag: "経験年数：3年",
          about: "ホームページ制作などで長年利用。セマンティックなマークアップを意識している。",
          icon: "/images/skill/front/html5.svg",
        },
      ],
    })
  }),
  http.get(`*/api/skills/back`, () => {
    console.log("📡 Mock hit: GET /api/skills/back")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          name: "PHP",
          rank: "★★★★",
          tag: "経験年数：3年",
          about: "ホームページ制作などで長年利用。セマンティックなマークアップを意識している。",
          icon: "/images/skill/back/php.svg",
        },
      ],
    })
  }),
  http.get(`*/api/skills/infra`, () => {
    console.log("📡 Mock hit: GET /api/skills/infra")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          name: "AWS",
          rank: "★★★★",
          tag: "経験年数：3年",
          about: "ホームページ制作などで長年利用。セマンティックなマークアップを意識している。",
          icon: "/images/skill/infra/aws.svg",
        },
      ],
    })
  }),
  http.get(`*/api/skills/other`, () => {
    console.log("📡 Mock hit: GET /api/skills/other")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          name: "Figma",
          rank: "★★★★",
          tag: "経験年数：3年",
          about: "ホームページ制作などで長年利用。セマンティックなマークアップを意識している。",
          icon: "/images/skill/other/figma.svg",
        },
      ],
    })
  }),
  http.get("https://zenn.dev/api/articles", ({ request }) => {
    const url = new URL(request.url)
    const username = url.searchParams.get("username") // 👈 ここで取得
    console.log("📡 Mock hit:", username)

    // username の値に応じて動的レスポンスを返す
    if (username === "643866") {
      return HttpResponse.json({
        articles: [
          {
            id: 463489,
            post_type: "Article",
            title: "[Next.js] サンプル記事",
            published_at: "2023-01-01",
            article_type: "tech",
            emoji: "🚀",
            path: "/articles/463489",
          },
          {
            id: 463490,
            post_type: "Article",
            title: "[Next.js] サンプル記事",
            published_at: "2023-01-01",
            article_type: "tech",
            emoji: "🚀",
            path: "/articles/463489",
          },
          {
            id: 463491,
            post_type: "Article",
            title: "[Next.js] サンプル記事",
            published_at: "2023-01-01",
            article_type: "tech",
            emoji: "🚀",
            path: "/articles/463489",
          },
        ],
      })
    }

    // username が違う場合
    return HttpResponse.json({ articles: [] })
  }),
  // ポートフォリオデータのモック
  http.get(`*/api/portfolios`, () => {
    console.log("📡 Mock hit: GET /api/portfolios")
    return HttpResponse.json({
      data: [
        {
          id: 3,
          name: "To You Design(ポートフォリオサイト)1",
          date: "2024-11-30",
          tag: ["React", "Next.js", "Ruby"],
          topImg: "/images/portfolio/portfolio_top3.png",
          front_url: "https://to-you-design.vercel.app/",
          front_github: "https://github.com/takoyan33/nextjs-portfolio",
          back_github: "https://github.com/takoyan33/next-portfolio-backend-posgre",
          color: "portfolio__tag--color4",
          about:
            "<p>自分についての経歴や経験を振り返るために、ポートフォリオサイトとして、Next.jsとRuby on Railsで制作しました。</p>",
          aboutImg: "/images/portfolio/portfolio_about3.png",
          function:
            "<p>内容としては</p><ul><li>経歴、職歴紹介</li><li>ポートフォリオ紹介</li><li>ブログ表示</li><li>プロフィール画面</li></ul><p>があります</p>",
          functionImg: "/images/portfolio/portfolio_function3.png",
          appeal:
            "<p>意識した点は、1つはCSS設計を意識して、綺麗にコーディングしている点です。レスポンシブを意識した実装をしました。<br>2つ目は、App Routerで実装し、読み込みを早めるため、Server Componentを利用しながら実装している点です。<br>3つ目にRuby on RailsでバックエンドのAPIを作っており、そこからデータを取得している点です。</p>",
          appealImg: "/images/portfolio/portfolio_appeal3.png",
          front_skill: ["React", "Next.js", "SCSS", "Biome"],
          back_skill: ["Ruby on Rails", "Ruby"],
          infra_skill: ["Vercel", "Render"],
          time: "2ヶ月",
          prev_title: "Manga Study",
          prev_article_id: "2",
          next_title: "サークル管理App",
          next_article_id: "4",
        },
        {
          id: 4,
          name: "To You Design(ポートフォリオサイト)2",
          date: "2026-11-30",
          tag: ["React", "Next.js", "Ruby"],
          topImg: "/images/portfolio/portfolio_top3.png",
          front_url: "https://to-you-design.vercel.app/",
          front_github: "https://github.com/takoyan33/nextjs-portfolio",
          back_github: "https://github.com/takoyan33/next-portfolio-backend-posgre",
          color: "portfolio__tag--color4",
          about:
            "<p>自分についての経歴や経験を振り返るために、ポートフォリオサイトとして、Next.jsとRuby on Railsで制作しました。</p>",
          aboutImg: "/images/portfolio/portfolio_about3.png",
          function:
            "<p>内容としては</p><ul><li>経歴、職歴紹介</li><li>ポートフォリオ紹介</li><li>ブログ表示</li><li>プロフィール画面</li></ul><p>があります</p>",
          functionImg: "/images/portfolio/portfolio_function3.png",
          appeal:
            "<p>意識した点は、1つはCSS設計を意識して、綺麗にコーディングしている点です。レスポンシブを意識した実装をしました。<br>2つ目は、App Routerで実装し、読み込みを早めるため、Server Componentを利用しながら実装している点です。<br>3つ目にRuby on RailsでバックエンドのAPIを作っており、そこからデータを取得している点です。</p>",
          appealImg: "/images/portfolio/portfolio_appeal3.png",
          front_skill: ["React", "Next.js", "SCSS", "Biome"],
          back_skill: ["Ruby on Rails", "Ruby"],
          infra_skill: ["Vercel", "Render"],
          time: "2ヶ月",
          prev_title: "Manga Study",
          prev_article_id: "2",
          next_title: "サークル管理App",
          next_article_id: "4",
        },
        {
          id: 5,
          name: "To You Design(ポートフォリオサイト)3",
          date: "2023-11-30",
          tag: ["React", "Next.js", "Ruby"],
          topImg: "/images/portfolio/portfolio_top3.png",
          front_url: "https://to-you-design.vercel.app/",
          front_github: "https://github.com/takoyan33/nextjs-portfolio",
          back_github: "https://github.com/takoyan33/next-portfolio-backend-posgre",
          color: "portfolio__tag--color4",
          about:
            "<p>自分についての経歴や経験を振り返るために、ポートフォリオサイトとして、Next.jsとRuby on Railsで制作しました。</p>",
          aboutImg: "/images/portfolio/portfolio_about3.png",
          function:
            "<p>内容としては</p><ul><li>経歴、職歴紹介</li><li>ポートフォリオ紹介</li><li>ブログ表示</li><li>プロフィール画面</li></ul><p>があります</p>",
          functionImg: "/images/portfolio/portfolio_function3.png",
          appeal:
            "<p>意識した点は、1つはCSS設計を意識して、綺麗にコーディングしている点です。レスポンシブを意識した実装をしました。<br>2つ目は、App Routerで実装し、読み込みを早めるため、Server Componentを利用しながら実装している点です。<br>3つ目にRuby on RailsでバックエンドのAPIを作っており、そこからデータを取得している点です。</p>",
          appealImg: "/images/portfolio/portfolio_appeal3.png",
          front_skill: ["React", "Next.js", "SCSS", "Biome"],
          back_skill: ["Ruby on Rails", "Ruby"],
          infra_skill: ["Vercel", "Render"],
          time: "2ヶ月",
          prev_title: "Manga Study",
          prev_article_id: "2",
          next_title: "サークル管理App",
          next_article_id: "4",
        },
      ],
    })
  }),
  http.get(`*/api/portfolios/:id`, ({ params }) => {
    const { id } = params
    console.log("📡 Mock hit: GET /api/portfolios/:id")
    return HttpResponse.json({
      data: {
        id: id,
        name: "To You Design(ポートフォリオサイト)1",
        date: "2023-11-30",
        tag: ["React", "Next.js", "Ruby"],
        topImg: "/images/portfolio/portfolio_top3.png",
        front_url: "https://to-you-design.vercel.app/",
        front_github: "https://github.com/takoyan33/nextjs-portfolio",
        back_github: "https://github.com/takoyan33/next-portfolio-backend-posgre",
        color: "portfolio__tag--color4",
        about:
          "<p>自分についての経歴や経験を振り返るために、ポートフォリオサイトとして、Next.jsとRuby on Railsで制作しました。</p>",
        aboutImg: "/images/portfolio/portfolio_about3.png",
        function:
          "<p>内容としては</p><ul><li>経歴、職歴紹介</li><li>ポートフォリオ紹介</li><li>ブログ表示</li><li>プロフィール画面</li></ul><p>があります</p>",
        functionImg: "/images/portfolio/portfolio_function3.png",
        appeal: `<p>意識した点は、1つはCSS設計を意識し、PC,SP共に綺麗にコーディングしている点です。<br>2つ目は、App Routerで実装し、読み込みを早めるため、Server Componentを利用しながら実装している点です。<br>3つ目にRuby on RailsでバックエンドのAPIを作っており、コスト削減のため、AWSではなく、Neon + Renderの構成で構築している点です。</p><br><a href="https://github.com/takoyan33/nextjs-portfolio/tree/main/docs/frontend">画面仕様書</a><br><a href="https://miro.com/app/board/uXjVHIkuQME=/?share_link_id=612941383020">画面遷移図、アーキテクチャ図</a><br><a href=" https://github.com/takoyan33/next-portfolio-backend-posgre/blob/main/docs/er_diagram.md">ER図</a><br><a href=" https://github.com/takoyan33/next-portfolio-backend-posgre/blob/main/docs/table.md">テーブル定義書 </a><br><a href=" https://github.com/takoyan33/nextjs-portfolio/blob/main/docs/api.md">API設計書 </a><br>`,
        appealImg: "/images/portfolio/portfolio_appeal3.png",
        body_markdown:
          "### ポートフォリオについて\n\nNext.js と Ruby on Rails で制作したポートフォリオです。\n\n![トップ画面](/images/portfolio/portfolio_top3.png)\n\n### 主な機能\n\n- ポートフォリオ紹介\n- Zenn 記事表示\n- 管理画面からの入稿",
        front_skill: ["React", "Next.js", "SCSS", "Biome"],
        back_skill: ["Ruby on Rails", "Ruby"],
        infra_skill: ["Vercel", "Render"],
        time: "2ヶ月",
        prev_title: "Manga Study",
        prev_article_id: "2",
        next_title: "サークル管理App",
        next_article_id: "4",
      },
    })
  }),
  http.get(`*/api/portfolios`, () => {
    console.log("📡 Mock hit: GET /api/portfolios/4")
    return HttpResponse.json({
      data: {
        id: 4,
        name: "To You Design(ポートフォリオサイト)2",
        date: "2023-11-30",
        tag: ["React", "Next.js", "Ruby"],
        topImg: "/images/portfolio/portfolio_top3.png",
        front_url: "https://to-you-design.vercel.app/",
        front_github: "https://github.com/takoyan33/nextjs-portfolio",
        back_github: "https://github.com/takoyan33/next-portfolio-backend-posgre",
        color: "portfolio__tag--color4",
        about:
          "<p>自分についての経歴や経験を振り返るために、ポートフォリオサイトとして、Next.jsとRuby on Railsで制作しました。</p>",
        aboutImg: "/images/portfolio/portfolio_about3.png",
        function:
          "<p>内容としては</p><ul><li>経歴、職歴紹介</li><li>ポートフォリオ紹介</li><li>ブログ表示</li><li>プロフィール画面</li></ul><p>があります</p>",
        functionImg: "/images/portfolio/portfolio_function3.png",
        appeal:
          "<p>意識した点は、1つはCSS設計を意識して、綺麗にコーディングしている点です。レスポンシブを意識した実装をしました。<br>2つ目は、App Routerで実装し、読み込みを早めるため、Server Componentを利用しながら実装している点です。<br>3つ目にRuby on RailsでバックエンドのAPIを作っており、そこからデータを取得している点です。</p>",
        appealImg: "/images/portfolio/portfolio_appeal3.png",
        front_skill: ["React", "Next.js", "SCSS", "Biome"],
        back_skill: ["Ruby on Rails", "Ruby"],
        infra_skill: ["Vercel", "Render"],
        time: "2ヶ月",
        prev_title: "Manga Study",
        prev_article_id: "2",
        next_title: "サークル管理App",
        next_article_id: "4",
      },
    })
  }),
  // ポートフォリオデータのモック
  http.get(`*/api/v1/portfolios`, () => {
    console.log("📡 Mock hit: GET /api/portfolios")
    return HttpResponse.json({
      status: 404,
      data: [],
    })
  }),
  http.get(`*/api/profiles`, () => {
    console.log("📡 Mock hit: GET /api/profiles")
    return HttpResponse.json({
      data: [
        {
          id: 1,
          content:
            "北海道在住の社会人3年目のエンジニア。<br />大学在学中に、プログラミングに興味を持ち、HTML/CSSから学習を始めました。<br />文系大学を卒業後、フロントエンドエンジニアとして、WebサイトやWebシステムの構築をしています。<br />現在はReactやVueを中心に、更なるフロントエンド技術の向上を目指しています。<br />好きな食べ物は、豚丼と山岡家のラーメンです🍜。<br />「To You Design」という名前には、UI/UX・設計からアーキテクチャ・実装まで「ものづくり」のすべてをデザインし、<br />それをユーザーに届けたい、という想いを込めています。",
          hobby: "ボードゲーム、ギター",
          license: "基本情報技術者試験",
        },
      ],
    })
  }),

  // ==========================================
  // 認証系のモック (Auth Handlers)
  // ==========================================

  // API-001: ユーザー登録
  http.post(`*/api/v1/auth/register`, async ({ request }) => {
    console.log("📡 Mock hit: POST /api/v1/auth/register")
    const body = (await request.json()) as { email?: string; password?: string }

    // バリデーションエラーのモック (例: 重複メールアドレス)
    if (body.email === "existing@example.com") {
      return HttpResponse.json(
        { message: "Validation failed: Email has already been taken" },
        { status: 400 },
      )
    }

    return HttpResponse.json(
      {
        token: "mocked-jwt-token-register-12345",
        user: {
          id: 1,
          email: body.email || "user@example.com",
        },
      },
      { status: 201 },
    )
  }),

  // API-002: ログイン
  http.post(`*/api/v1/auth/login`, async ({ request }) => {
    console.log("📡 Mock hit: POST /api/v1/auth/login")
    const body = (await request.json()) as { email?: string; password?: string }

    // 認証失敗の判定（メールかパスワードが一致しない場合）
    if (body.email !== "admin@example.com" || body.password !== "password123") {
      return HttpResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // 認証成功
    return HttpResponse.json(
      {
        token: "mocked-jwt-token-login-67890",
        user: {
          id: 1,
          email: "admin@example.com",
        },
      },
      { status: 200 },
    )
  }),

  // API-003: トークン検証 (validate)
  http.get(`*/api/v1/auth/validate`, ({ request }) => {
    console.log("📡 Mock hit: GET /api/v1/auth/validate")
    const authHeader = request.headers.get("Authorization")

    // 許容する有効なトークンのリスト
    const validTokens = [
      "Bearer mocked-jwt-token-login-67890",
      "Bearer mocked-jwt-token-register-12345",
    ]

    // Authorization ヘッダーが存在しない、またはトークンが一致しない場合
    if (!authHeader || !validTokens.includes(authHeader)) {
      console.log("❌ Token invalid or missing:", authHeader)
      return HttpResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // トークンが正しかった場合
    return HttpResponse.json(
      {
        message: "Token is valid",
        user: {
          id: 1,
          email: "admin@example.com",
        },
      },
      { status: 200 },
    )
  }),
]
