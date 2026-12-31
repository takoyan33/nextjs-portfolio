import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"

import { HomeFvSection } from "@/app/(home)/sections/home-fv-section"

// 3Dモデルは描画せずプレースホルダーに差し替える
vi.mock("@/components/parts/three-model", () => ({
  default: () => <div data-testid="three-model" />,
}))

describe("HomeFvSection（A案）", () => {
  test("タイトル・サブタイトルが表示される", () => {
    render(<HomeFvSection />)

    expect(screen.getByText("FRONT-END ENGINEER")).toBeVisible()
    // SPで1行に収めるため、タイトルは「To You Design」の1つの見出し
    expect(screen.getByRole("heading", { name: "To You Design" })).toBeVisible()
    expect(screen.getByRole("heading", { name: "Portfolio" })).toBeVisible()
    expect(screen.queryByText("阿部 舜平")).not.toBeInTheDocument()
    expect(screen.queryByText("React / Next.js / Vue / Nuxt.js")).not.toBeInTheDocument()
    expect(screen.queryByText("SCROLL")).not.toBeInTheDocument()
    expect(screen.getByTestId("three-model")).toBeInTheDocument()
  })
})
