import type { Metadata } from "next"
import { Suspense } from "react"

import type { PortfolioType } from "../types"

import { PortfolioList } from "@/app/portfolios/_containers/portfolio-list"
import { Breadcrumb, LowerTitle } from "@/components/ui"
import { fetchPortfoliosFront } from "@/hooks/fetch"
import { ApiRequestError } from "@/hooks/fetcher"
import "@/styles/page/_portfolio.scss"
import { PATH } from "@/utils/path"

export const dynamic = "force-static"
export const revalidate = 3600

export const metadata: Metadata = {
  title: "To You Design - Portfolio",
}

const Portfolio = async ({ searchParams }: { searchParams: { order?: "new" | "old" } }) => {
  let portfolios: PortfolioType[] = []
  let loadError = false

  try {
    const res = await fetchPortfoliosFront()
    portfolios = res.data ?? []
  } catch (error) {
    loadError = true
    if (error instanceof ApiRequestError) {
      console.warn(`Portfolio list could not be loaded: ${error.status}`, error)
    } else {
      console.error("Portfolio list could not be loaded", error)
    }
  }

  const sorted = [
    ...portfolios.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
  ]

  if (searchParams.order === "new") {
    sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  if (searchParams.order === "old") {
    sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  return (
    <main>
      <div className="max_width">
        <Breadcrumb items={[{ name: "Portfolio", link: PATH.PORTFOLIO }]} />
      </div>

      <LowerTitle title="Portfolio" enTitle="制作物" />

      {loadError && (
        <p role="status" className="max_width">
          ポートフォリオを一時的に読み込めません。時間をおいて再度お試しください。
        </p>
      )}
      <Suspense fallback={<div>Loading portfolios...</div>}>
        <PortfolioList portfolios={sorted} />
      </Suspense>
    </main>
  )
}

export default Portfolio
