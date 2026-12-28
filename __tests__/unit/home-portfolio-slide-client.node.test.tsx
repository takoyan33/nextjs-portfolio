import "@testing-library/jest-dom"
import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { HomePortfolioSlideClient } from "@/app/(home)/_containers/home-portfolio-slide/home-portfolio-slide-client"
import type { PortfolioType } from "@/types"

const makePortfolios = (count: number): PortfolioType[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `ポートフォリオ${i + 1}`,
    date: "2024-11-30",
    tag: ["React"],
    topImg: "/images/portfolio/portfolio_top3.png",
    front_url: "https://example.com/",
    front_github: "https://github.com/example/example",
    color: "portfolio__tag--color4",
    about: "",
    aboutImg: "",
    function: "",
    functionImg: "",
    appeal: "",
    appealImg: "",
    front_skill: ["React"],
    time: "1ヶ月",
  }))

describe("HomePortfolioSlideClient", () => {
  test.each([1, 2, 3])("%i件のときはSwiperを使わず静的表示になる", (count) => {
    const { container } = render(<HomePortfolioSlideClient portfolios={makePortfolios(count)} />)

    expect(container.querySelector(".swiper")).toBeNull()
    expect(container.querySelectorAll(".portfolio-content-static__item")).toHaveLength(count)
    expect(container.querySelector(".prev-button")).toBeNull()
    expect(container.querySelector(".next-button")).toBeNull()
    for (let i = 1; i <= count; i++) {
      expect(screen.getByText(`ポートフォリオ${i}`)).toBeVisible()
    }
  })

  test("4件以上のときはSwiper表示になる", () => {
    const { container } = render(<HomePortfolioSlideClient portfolios={makePortfolios(4)} />)

    expect(container.querySelector(".swiper")).not.toBeNull()
    expect(container.querySelectorAll(".swiper-slide")).toHaveLength(4)
    expect(container.querySelector(".portfolio-content-static")).toBeNull()
  })
})
