import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchPortfolio } from "@/hooks/fetch"

export default async function Portfolio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const portfolio = await fetchPortfolio(id)

  if (portfolio.status == 404 || !portfolio.data) {
    notFound()
  }

  return <EditDetail portfolio={portfolio.data} />
}
