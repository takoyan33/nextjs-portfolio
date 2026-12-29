import { describe, expect, it, vi } from "vitest"

import sitemap from "@/app/sitemap"
import { breadcrumbJsonLd, siteJsonLd } from "@/utils/json-ld"

vi.mock("@/hooks/fetch", () => ({
  fetchPortfoliosFront: vi.fn().mockResolvedValue({
    data: [
      { id: 9, date: "2026-11-26" },
      { id: 2, date: "2024-02-31" },
    ],
  }),
}))

vi.mock("@/utils/zenn", () => ({
  fetchZennArticles: vi
    .fn()
    .mockResolvedValue([{ id: 1, published_at: "2026-12-01T00:00:00.000Z" }]),
}))

describe("JSON-LD", () => {
  it("WebSiteとPersonを含む", () => {
    const types = siteJsonLd["@graph"].map((item) => item["@type"])
    expect(types).toEqual(["WebSite", "Person"])
  })

  it("BreadcrumbListを位置付きで生成する", () => {
    const result = breadcrumbJsonLd([
      { name: "トップ", link: "/" },
      { name: "Blog", link: "/blog" },
    ])
    expect(result["@type"]).toBe("BreadcrumbList")
    expect(result.itemListElement[0]).toMatchObject({
      position: 1,
      item: "https://to-you-design.vercel.app",
    })
    expect(result.itemListElement[1]).toMatchObject({
      position: 2,
      item: "https://to-you-design.vercel.app/blog",
    })
  })
})

describe("sitemap", () => {
  it("ポートフォリオ詳細とBlogを含み、lastModifiedが正確", async () => {
    const entries = await sitemap()
    const urls = entries.map((entry) => entry.url)
    expect(urls).toContain("https://to-you-design.vercel.app/portfolios/9")
    expect(urls).toContain("https://to-you-design.vercel.app/blog")

    const portfolio = entries.find((entry) => entry.url.endsWith("/portfolios/9"))
    expect(portfolio?.lastModified).toEqual(new Date("2026-11-26"))

    // 存在しない日付は lastModified にしない
    const invalid = entries.find((entry) => entry.url.endsWith("/portfolios/2"))
    expect(invalid?.lastModified).toBeUndefined()

    const blog = entries.find((entry) => entry.url.endsWith("/blog"))
    expect(blog?.lastModified).toEqual(new Date("2026-12-01T00:00:00.000Z"))
  })
})
