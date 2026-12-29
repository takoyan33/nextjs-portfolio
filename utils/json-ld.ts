import { PATH } from "@/utils/path"
import { siteConfig } from "@/utils/site"

/** サイト全体の構造化データ（WebSite / Person） */
export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      inLanguage: "ja",
    },
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: "阿部舜平",
      alternateName: "Abe Shumpei",
      url: siteConfig.url,
      jobTitle: "フロントエンドエンジニア",
      sameAs: [siteConfig.links.github, siteConfig.links.zenn, siteConfig.links.qiita],
    },
  ],
} as const

export interface BreadcrumbJsonLdItem {
  name: string
  link?: string
}

/** パンくずリストの構造化データ */
export const breadcrumbJsonLd = (items: BreadcrumbJsonLdItem[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    ...(item.link ? { item: `${PATH.PROD_URL}${item.link === PATH.INDEX ? "" : item.link}` } : {}),
  })),
})
