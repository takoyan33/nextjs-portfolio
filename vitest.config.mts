/// <reference types="vitest" />
import path from "node:path"

import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      hooks: path.resolve(__dirname, "./hooks"),
      "@": path.resolve(__dirname, "./"),
    },
  },
  define: {
    "process.env.BASE_API_URL": JSON.stringify("http://localhost:3001/"),
    "process.env.NEXT_PUBLIC_API_URL": JSON.stringify("http://localhost:3001/"),
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "browser",
          setupFiles: "./setupTests.browser.ts",
          include: ["**/*.browser.test.tsx"],
          environment: "happy-dom",
          browser: {
            enabled: true,
            headless: true,
            viewport: {
              width: 414,
              height: 896,
            },
            provider: playwright({
              contextOptions: {
                deviceScaleFactor: 1,
              },
            }),
            instances: [
              {
                browser: "chromium",
              },
            ],
            expect: {
              toMatchScreenshot: {
                comparatorOptions: {
                  threshold: 0.2,
                },
              },
            },
          },
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          include: ["**/*.node.test.{ts,tsx}"],
          exclude: [
            "**/node_modules/**",
            "__tests__/api/**/*.node.test.tsx",
            "__tests__/integration/proxy.node.test.tsx",
            "__tests__/unit/fetcher.node.test.tsx",
            "__tests__/unit/date.node.test.ts",
            "__tests__/unit/site-config.node.test.ts",
            "__tests__/unit/zenn.node.test.ts",
            "__tests__/hooks/cookie-action.node.test.ts",
          ],
          setupFiles: "./setupTests.js",
          environment: "happy-dom",
          environmentOptions: {
            // APIモック（http://localhost:3001）と同一オリジンにし、happy-domのfetchが
            // CORSプリフライト（OPTIONS）を送らないようにする（MSW 3は自動応答しない）
            happyDOM: { url: "http://localhost:3001/" },
          },
          pool: "threads",
          // Server Componentのテスト用設定
          server: {
            deps: {
              inline: ["server-only"],
            },
          },
        },
      },
      {
        extends: true,
        test: {
          name: "node",
          // DOM不要な純ロジック（APIルート・proxy・fetcher・日付・設定・Zenn取得・cookie）はhappy-domを使わずnode環境で実行する
          include: [
            "__tests__/api/**/*.node.test.tsx",
            "__tests__/integration/proxy.node.test.tsx",
            "__tests__/unit/fetcher.node.test.tsx",
            "__tests__/unit/date.node.test.ts",
            "__tests__/unit/site-config.node.test.ts",
            "__tests__/unit/zenn.node.test.ts",
            "__tests__/hooks/cookie-action.node.test.ts",
          ],
          environment: "node",
          setupFiles: "./setupTests.node.ts",
          pool: "threads",
          server: {
            deps: {
              inline: ["server-only"],
            },
          },
        },
      },
    ],
  },
})
