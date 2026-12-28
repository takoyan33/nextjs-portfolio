import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"

import PortfolioItem from "@/components/ui/portfolio-item"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

const renderPortfolioItem = (portfolio_tag: string[]) =>
  render(
    <PortfolioItem
      portfolio_id={1}
      portfolio_name="制作物"
      portfolio_date="2026-01-01"
      portfolio_tag={portfolio_tag}
      portfolio_topImg="/images/portfolio1.png"
    />,
  )

describe("PortfolioItem", () => {
  test("タグが3件以下なら全て表示し、省略記号を表示しない", () => {
    renderPortfolioItem(["React", "Next.js", "TypeScript"])

    expect(screen.getByText("#React")).toBeVisible()
    expect(screen.getByText("#Next.js")).toBeVisible()
    expect(screen.getByText("#TypeScript")).toBeVisible()
    expect(screen.queryByText("...")).not.toBeInTheDocument()
  })

  test("タグが4件以上なら3件まで表示し、残りを省略記号で示す", () => {
    renderPortfolioItem(["React", "Next.js", "TypeScript", "Hono", "Cloudflare Workers"])

    expect(screen.getByText("#React")).toBeVisible()
    expect(screen.getByText("#Next.js")).toBeVisible()
    expect(screen.getByText("#TypeScript")).toBeVisible()
    expect(screen.queryByText("#Hono")).not.toBeInTheDocument()
    expect(screen.queryByText("#Cloudflare Workers")).not.toBeInTheDocument()
    expect(screen.getByLabelText("他2件のタグ")).toHaveTextContent("...")
  })
})
