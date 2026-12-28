import type { MetadataRoute } from "next"

import { fetchPortfoliosFront } from "@/hooks/fetch"
import { PATH } from "@/utils/path"
import { fetchZennArticles } from "@/utils/zenn"

/** 日付文字列が有効な場合のみ Date に変換する */
const toValidDate = (value: string | Date | undefined): Date | undefined => {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  // "2024-02-31" のような存在しない日付は繰り上がるため、年月日が一致するか確認する
  if (typeof value === "string") {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (match) {
      const [, y, m, d] = match
      if (
        date.getUTCFullYear() !== Number(y) ||
        date.getUTCMonth() + 1 !== Number(m) ||
        date.getUTCDate() !== Number(d)
      ) {
        return undefined
      }
    }
  }
  return date
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: PATH.PROD_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${PATH.PROD_URL}${PATH.ABOUT}`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${PATH.PROD_URL}${PATH.PORTFOLIO}`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${PATH.PROD_URL}${PATH.CONTACT}`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${PATH.PROD_URL}${PATH.PRIVACY_POLICY}`, changeFrequency: "yearly", priority: 0.3 },
  ]

  // Blogは最新記事の公開日を lastModified とする
  const articles = await fetchZennArticles({ revalidate: 3600 })
  const latestArticleDate = toValidDate(articles[0]?.published_at)
  staticPages.push({
    url: `${PATH.PROD_URL}${PATH.BLOG}`,
    ...(latestArticleDate ? { lastModified: latestArticleDate } : {}),
    changeFrequency: "weekly",
    priority: 0.8,
  })

  // ポートフォリオ詳細はAPIから取得し、制作日を lastModified とする
  let portfolioPages: MetadataRoute.Sitemap = []
  try {
    const res = await fetchPortfoliosFront()
    portfolioPages = (res.data ?? []).map((portfolio) => {
      const lastModified = toValidDate(portfolio.date)
      return {
        url: `${PATH.PROD_URL}${PATH.PORTFOLIO}/${portfolio.id}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }
    })
  } catch {
    // API取得失敗時は静的ページのみ返す
    portfolioPages = []
  }

  return [...staticPages, ...portfolioPages]
}
