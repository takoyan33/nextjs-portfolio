import "@testing-library/jest-dom/vitest"
import { render, screen } from "@testing-library/react"
import { type ReactNode } from "react"
import { describe, expect, test, vitest } from "vitest"

import BlogPagination from "@/app/blog/_containers/blog-pagination"

// next/link のモック（scroll prop を data 属性に出して検証する）
vitest.mock("next/link", () => ({
  default: ({
    children,
    href,
    className,
    scroll,
  }: {
    children: ReactNode
    href: string
    className?: string
    scroll?: boolean
  }) => (
    <a href={href} className={className} data-scroll={String(scroll)}>
      {children}
    </a>
  ),
}))

describe("BlogPagination", () => {
  test("ページ切り替えリンクはスクロール位置を維持する（scroll=false）", () => {
    render(<BlogPagination currentPage={2} totalPages={3} basePath="/blog" />)

    // 前へ・ページ番号・次への全リンクで scroll={false} になっている
    const links = screen.getAllByRole("link")
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link).toHaveAttribute("data-scroll", "false")
    }
  })

  test("リンク先が正しい（1ページ目はクエリなし）", () => {
    render(<BlogPagination currentPage={2} totalPages={3} basePath="/blog" />)

    expect(screen.getByRole("link", { name: "前へ" })).toHaveAttribute("href", "/blog")
    expect(screen.getByRole("link", { name: "1" })).toHaveAttribute("href", "/blog")
    expect(screen.getByRole("link", { name: "3" })).toHaveAttribute("href", "/blog?page=3")
    expect(screen.getByRole("link", { name: "次へ" })).toHaveAttribute("href", "/blog?page=3")
    // 現在ページはリンクにならない
    expect(screen.queryByRole("link", { name: "2" })).not.toBeInTheDocument()
  })

  test("総ページ数が1以下なら表示しない", () => {
    const { container } = render(<BlogPagination currentPage={1} totalPages={1} basePath="/blog" />)

    expect(container).toBeEmptyDOMElement()
  })
})
