import { readdir } from "node:fs/promises"
import path from "node:path"

import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchPortfolio } from "@/hooks/fetch"

export default async function Portfolio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const portfolio = await fetchPortfolio(id)

  if (portfolio.status == 404 || !portfolio.data) {
    notFound()
  }

  const imageDir = path.join(process.cwd(), "public/images/portfolio")
  const imageFiles = await readdir(imageDir).catch(() => [] as string[])
  const publicImages = imageFiles
    .filter((file) => /\.(png|jpe?g|webp|gif|svg)$/i.test(file))
    .sort()
    .map((file) => `/images/portfolio/${file}`)

  return <EditDetail portfolio={portfolio.data} publicImages={publicImages} />
}
