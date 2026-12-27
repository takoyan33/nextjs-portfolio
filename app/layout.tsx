import { GoogleTagManager } from "@next/third-parties/google"
import { SpeedInsights } from "@vercel/speed-insights/next"
import type { Metadata } from "next"
import { Josefin_Sans, Noto_Sans_JP } from "next/font/google"
import { cookies } from "next/headers"
import type React from "react"

import { Footer, Header } from "@/components/layout"
import { AdminHeader } from "@/components/layout/AdminHeader"
import { GoogleAnalytics } from "@/components/layout/GoogleAnalytics"
import { MockProvider } from "@/components/msw/MockProvider"
import "@/styles/globals.scss"
import { Clarity } from "@/utils/clarity"
import { siteConfig } from "@/utils/site"

// futura-pt-bold（Adobe Fonts）はGoogle Fontsに無いため、幾何学サンセリフのJosefin Sansで代替する
const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["200", "400", "600", "700"],
  display: "swap",
  variable: "--font-josefin-sans",
})

// 日本語フォントは容量が大きいため、必要なweightのみ・preloadなしで読み込む
const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  preload: false,
  variable: "--font-noto-sans-jp",
})

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1280,
        height: 640,
        alt: siteConfig.name,
      },
    ],
  },
  icons: {
    icon: "/favicon.ico",
  },
}

// devでのみMSWサーバーを起動
// HMRでも起動するため、layout.tsxにも記載
const isDevEnvironment = process.env.NODE_ENV === "development"
const mock = !!process.env.NEXT_PUBLIC_USE_MOCK
if (isDevEnvironment && mock) {
  const { server } = await import("@/mocks/server")
  server.listen()
}

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
  const gtmId = process.env.NEXT_PUBLIC_GTM ?? ""

  const cookieStore = cookies()
  const isAuth = (await cookieStore).get("auth_token")?.value !== undefined
  return (
    <html lang="ja" className={`${josefinSans.variable} ${notoSansJp.variable}`}>
      <head>
        <link rel="preconnect" href="https://y.clarity.ms" />
        <link rel="preconnect" href="https://www.clarity.ms" />
        {/* <script src="https://unpkg.com/react-scan/dist/auto.global.js" /> */}
        {process.env.NEXT_PUBLIC_NODE_ENV === "production" && (
          <>
            <SpeedInsights />
            <GoogleAnalytics />
            <GoogleTagManager gtmId={`GTM-${gtmId}`} />
            <Clarity />
          </>
        )}
      </head>
      <body>
        <MockProvider />
        <AdminHeader isAuth={isAuth} />
        <Header />
        {/* <ReactScan /> */}
        {children}
        <Footer />
      </body>
    </html>
  )
}

export default RootLayout
