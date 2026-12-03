import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PortfolioDetail } from "@/app/portfolios/[id]/portfolio-detail"
import { fetchPortfolio, fetchPortfoliosFront } from "@/hooks/fetch"
import { ApiRequestError } from "@/hooks/fetcher"
import "@/styles/page/_portfolioId.scss"
import { logger } from "@/utils/logger"
import { siteConfig } from "@/utils/site"

export const dynamic = "force-static"
export const dynamicParams = true
export const revalidate = 3600
export const maxDuration = 60

export async function generateStaticParams() {
  try {
    const res = await fetchPortfoliosFront({ signal: AbortSignal.timeout(10_000) })

    return (res.data ?? []).map((portfolio) => ({
      id: String(portfolio.id),
    }))
  } catch (error) {
    console.warn("Portfolio pre-rendering was skipped because the API was unavailable", error)
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params

  try {
    const portfolio = await fetchPortfolio(id)
    if (portfolio.data && portfolio.status !== 404) {
      return { title: `${siteConfig.name} - ${portfolio.data.name}` }
    }
  } catch (error) {
    if (error instanceof ApiRequestError && error.status !== 404) {
      console.warn(`Portfolio metadata could not be loaded for id=${id}`, error)
    }
  }

  return { title: siteConfig.name }
}

export default async function PortfolioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let portfolio: Awaited<ReturnType<typeof fetchPortfolio>>
  try {
    portfolio = await fetchPortfolio(id)
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound()
    throw error
  }

  logger.info({ data: portfolio?.data, status: portfolio?.status }, `/portfolios/${id}`)
  if (!portfolio.data || portfolio.status === 404) {
    notFound()
  }

  return <PortfolioDetail portfolio={portfolio.data} />
}
