import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { HomeBlogItem } from "@/app/(home)/_containers/home-blog/home-blog-item"

const baseProps = {
  id: 1,
  title: "Next.js vs TanStack Start の違いを10項目で検証してみた",
  published_at: new Date("2026-09-22T03:00:00.000Z"),
  path: "/643866/articles/example",
  liked_count: 12,
}

describe("HomeBlogItem", () => {
  test("日付・いいね数・タイトルが表示される", () => {
    render(<HomeBlogItem {...baseProps} />)

    expect(screen.getByText("2026年09月22日")).toBeVisible()
    expect(screen.getByText("♡12")).toBeVisible()
    expect(screen.getByText(baseProps.title)).toBeVisible()
  })

  test("いいね数が0件でも♡0と表示される", () => {
    render(<HomeBlogItem {...baseProps} liked_count={0} />)

    expect(screen.getByText("♡0")).toBeVisible()
    expect(screen.getByLabelText("いいね 0件")).toBeInTheDocument()
  })

  test("いいね数が大きい値でもそのまま表示される", () => {
    render(<HomeBlogItem {...baseProps} liked_count={12345} />)

    expect(screen.getByText("♡12345")).toBeVisible()
    expect(screen.getByLabelText("いいね 12345件")).toBeInTheDocument()
  })

  test("Zennの記事ページへ新しいタブでリンクする", () => {
    render(<HomeBlogItem {...baseProps} />)

    const link = screen.getByRole("link")
    expect(link).toHaveAttribute("href", "https://zenn.dev/643866/articles/example")
    expect(link).toHaveAttribute("target", "_blank")
  })

  test("いいね数はタイトルの右に表示される", () => {
    render(<HomeBlogItem {...baseProps} />)

    const title = screen.getByText(baseProps.title)
    const likes = screen.getByText("♡12")
    expect(title.compareDocumentPosition(likes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test("liked_countがundefinedの場合は♡0と表示される", () => {
    render(<HomeBlogItem {...baseProps} liked_count={undefined} />)

    expect(screen.getByText("♡0")).toBeVisible()
    expect(screen.getByLabelText("いいね 0件")).toBeInTheDocument()
  })

  test("liked_countがnullの場合は♡0と表示される", () => {
    render(<HomeBlogItem {...baseProps} liked_count={null} />)

    expect(screen.getByText("♡0")).toBeVisible()
    expect(screen.getByLabelText("いいね 0件")).toBeInTheDocument()
  })

  test("time要素にISO形式のdateTimeが付く", () => {
    render(<HomeBlogItem {...baseProps} />)

    expect(screen.getByText("2026年09月22日")).toHaveAttribute(
      "dateTime",
      "2026-09-22T03:00:00.000Z",
    )
  })
})
