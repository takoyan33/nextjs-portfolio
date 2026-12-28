import type { NextConfig } from "next"

import securityHeaders from "./headers"

const config: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  reactStrictMode: true,
  reactCompiler: true,
  turbopack: {
    resolveAlias: {
      // MSW 3の msw/browser は node 条件が null のため、SSR側の解決で失敗する。
      // 実体ファイルへ直接向けて解決だけ通す（実行はクライアントの動的importのみ）。
      "msw/browser": "./node_modules/msw/lib/browser/index.js",
    },
  },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ["image/webp"],
    qualities: [40, 60, 75],
    minimumCacheTTL: 2678400, // 31日: 画像は差し替え時にURLが変わる前提で長めにキャッシュ
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ]
  },

  // Keep all dynamically loaded New Relic agent modules in Vercel's server trace.
  outputFileTracingIncludes: {
    "/*": ["./node_modules/newrelic/**/*"],
  },

  // msw: MSW 3の msw/node をTurbopackのSSRチャンクにバンドルすると、
  // モジュール評価時にpathへURLが渡りTypeErrorになる（dev:mockで発生）。
  // 外部パッケージとしてNodeに直接読ませる。
  serverExternalPackages: ["pino", "newrelic", "msw"],
}

export default config
