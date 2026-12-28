import "@testing-library/jest-dom"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { ContactForm } from "@/app/contact/_containers/contact-form"

vi.mock("@emailjs/browser", () => ({
  send: vi.fn().mockResolvedValue({}),
}))

describe("ContactFormの表示とバリデーション", () => {
  test("フォームの各項目が画面に表示される", () => {
    render(<ContactForm />)
    expect(screen.getByText("名前")).toBeVisible()
    expect(screen.getByText("メールアドレス")).toBeVisible()
    expect(screen.getByText("メッセージ")).toBeVisible()
    expect(screen.getByRole("button", { name: "確認画面へ" })).toBeVisible()
  })

  test("必須項目が空の場合はエラーメッセージが表示される", async () => {
    render(<ContactForm />)
    const button = screen.getByRole("button", { name: "確認画面へ" })
    await userEvent.click(button)
    expect(screen.getByText("名前は入力必須です")).toBeVisible()
    expect(screen.getByText("正しいメールアドレスを入力してください")).toBeVisible()
    expect(screen.getByText("問い合わせ内容は5文字以上必要です")).toBeVisible()
  })

  test("エラーがaria属性とrole=alertで支援技術に伝わる", async () => {
    render(<ContactForm />)
    await userEvent.click(screen.getByRole("button", { name: "確認画面へ" }))

    const nameInput = screen.getByLabelText(/名前/)
    expect(nameInput).toHaveAttribute("aria-invalid", "true")
    expect(nameInput).toHaveAttribute("aria-describedby", "name-error")
    expect(nameInput).toHaveAttribute("autocomplete", "name")
    expect(screen.getByText("名前は入力必須です")).toHaveAttribute("role", "alert")

    const emailInput = screen.getByLabelText(/メールアドレス/)
    expect(emailInput).toHaveAttribute("aria-invalid", "true")
    expect(emailInput).toHaveAttribute("autocomplete", "email")
  })
})
