type SocialLink = {
  href: string
  src: string
  alt: string
  height: number
  width: number
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    href: "https://github.com/takoyan33",
    src: "/images/github-logo.png",
    alt: "GitHub",
    height: 30,
    width: 30,
  },
  {
    href: "https://qiita.com/shum03232",
    src: "/images/qiita-logo.png",
    alt: "Qiita",
    height: 30,
    width: 30,
  },
  {
    href: "https://zenn.dev/643866",
    src: "/images/logo-only.svg",
    alt: "Zenn",
    height: 30,
    width: 30,
  },
] as const

/**
 * BFF 経由の GET キャッシュ設定。
 * 以前は force-cache（無期限）で編集が反映されなかったため、
 * 12 時間（43200 秒）の revalidate + 管理画面更新時のタグ失効（utils/api-cache）に変更。
 * タグは fetcher がパスから付与する。
 */
export const CACHE_OPTIONS = { next: { revalidate: 43200 } } as const
