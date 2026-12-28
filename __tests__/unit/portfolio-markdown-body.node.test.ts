import { describe, expect, test } from "vitest"

import {
  extractPortfolioMarkdownHeadings,
  normalizePortfolioMarkdown,
} from "@/components/portfolio/markdown-body"

const collapsedBody =
  "## 概要  制作実績やプロフィールを表示するサイトです。  ![トップ画面](/images/portfolio/pei-portfolio-top.svg)  ## 使用技術  - Void - React - TypeScript - Hono - Cloudflare Workers - D1 ## 担当範囲  画面とAPIの設計、実装、Cloudflareへの公開と運用。 ## 成果  制作実績、プロフィール、Zennの記事、スキル、お問い合わせの画面を公開しました。"

describe("normalizePortfolioMarkdown", () => {
  test("改行が潰れたMarkdownの見出し・段落・リストを復元する", () => {
    const normalized = normalizePortfolioMarkdown(collapsedBody)

    expect(normalized).toContain("## 概要\n\n制作実績やプロフィールを表示するサイトです。")
    expect(normalized).toContain("![トップ画面](/images/portfolio/pei-portfolio-top.svg)")
    expect(normalized).toContain(
      "## 使用技術\n\n- Void\n- React\n- TypeScript\n- Hono\n- Cloudflare Workers\n- D1",
    )
    expect(normalized).toContain("## 担当範囲\n\n画面とAPIの設計")
    expect(normalized).toContain("## 成果\n\n制作実績、プロフィール")
  })

  test("正規化は冪等である", () => {
    const once = normalizePortfolioMarkdown(collapsedBody)
    expect(normalizePortfolioMarkdown(once)).toBe(once)
  })

  test("改行入りの正常なMarkdownは変更しない", () => {
    const body = [
      "## 概要",
      "",
      "制作実績を表示するサイトです。  ",
      "次の行です。",
      "",
      "## 使用技術",
      "",
      "- React - TypeScript",
      "- Hono",
      "",
      "```ts",
      "const label = 'a  ## not a heading'",
      "```",
    ].join("\n")

    expect(normalizePortfolioMarkdown(body)).toBe(body)
  })

  test("Markdown記号を含まない通常の文章は変更しない", () => {
    const body = "これは通常の文章です。  空白が2つあります。"
    expect(normalizePortfolioMarkdown(body)).toBe(body)
  })
})

describe("extractPortfolioMarkdownHeadings", () => {
  test("改行が潰れたMarkdownからも見出しを抽出する", () => {
    const headings = extractPortfolioMarkdownHeadings(collapsedBody)

    expect(headings.map((heading) => heading.text)).toEqual([
      "概要",
      "使用技術",
      "担当範囲",
      "成果",
    ])
    expect(headings.every((heading) => heading.level === 2)).toBe(true)
  })
})
