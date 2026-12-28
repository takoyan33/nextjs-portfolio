import { describe, expect, test } from "vitest"

import { SOCIAL_LINKS } from "@/utils/data"
import { PATH } from "@/utils/path"
import { siteConfig } from "@/utils/site"

describe("PATH", () => {
  test("公開ページのパスが定義されている", () => {
    expect(PATH.INDEX).toBe("/")
    expect(PATH.ABOUT).toBe("/about")
    expect(PATH.PORTFOLIO).toBe("/portfolios")
    expect(PATH.BLOG).toBe("/blog")
    expect(PATH.CONTACT).toBe("/contact")
  })

  test("管理画面のパスはすべて/admin配下にある", () => {
    const adminPaths = [
      PATH.ADMIN,
      PATH.DASHBOARD,
      PATH.EDIT_PORTFOLIO,
      PATH.EDIT_HISTORY,
      PATH.EDIT_JOB,
      PATH.EDIT_LICENSE,
      PATH.EDIT_SKILL,
    ]
    for (const path of adminPaths) {
      expect(path.startsWith("/admin")).toBe(true)
    }
  })

  test("パスに重複がない", () => {
    const values = Object.values(PATH)
    expect(new Set(values).size).toBe(values.length)
  })
})

describe("siteConfig / SOCIAL_LINKS", () => {
  test("サイトURLは本番URLと一致する", () => {
    expect(siteConfig.url).toBe(PATH.PROD_URL)
    expect(siteConfig.url.startsWith("https://")).toBe(true)
  })

  test("SNSリンクはすべてhttpsで、altが重複しない", () => {
    for (const link of SOCIAL_LINKS) {
      expect(link.href.startsWith("https://")).toBe(true)
      expect(link.alt.length).toBeGreaterThan(0)
    }
    const alts = SOCIAL_LINKS.map((link) => link.alt)
    expect(new Set(alts).size).toBe(alts.length)
  })

  test("Zennのユーザー名がリンクから取得できる", () => {
    expect(siteConfig.links.zenn.split("/").pop()).toBeTruthy()
  })
})
