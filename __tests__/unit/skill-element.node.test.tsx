import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"

import { SkillElement } from "@/components/ui/skill-element"

test("SkillElementが表示される", () => {
  render(
    <SkillElement
      name="JavaScript"
      rank="⭐️"
      icon="/images/skill/html5.svg"
      about="JavaScriptdescription"
    />,
  )
  expect(screen.getByText("JavaScript")).toBeVisible()
  expect(screen.getByText("⭐️")).toBeVisible()
})

test("SkillElementのアコーディオンが表示される", async () => {
  render(
    <SkillElement
      name="JavaScript"
      rank="⭐️"
      icon="/images/skill/html5.svg"
      about="JavaScriptdescription"
    />,
  )

  const label = screen.getByText("JavaScript")
  //親の <summary> を取得
  const summary = label.closest("summary")

  if (!summary) throw new Error("summary not found")

  await userEvent.click(summary)

  expect(screen.getByText("JavaScriptdescription")).toBeVisible()
})

test("実務・個人開発の両方あるスキルは経験年数の下に両方表示される", async () => {
  render(
    <SkillElement
      name="React/Next.js"
      rank="★★★★"
      tag="経験年数：3年"
      icon="/images/skill/front/react.svg"
      about="説明"
      work_experience
      personal_experience
    />,
  )
  const summary = screen.getByText("React/Next.js").closest("summary")
  if (!summary) throw new Error("summary not found")
  await userEvent.click(summary)
  expect(screen.getByText("経験年数：3年")).toBeVisible()
  expect(screen.getByText("実務経験有")).toBeVisible()
  expect(screen.getByText("個人開発経験有")).toBeVisible()
})

test("個人開発のみのスキルは個人開発経験有だけ表示される", async () => {
  render(
    <SkillElement
      name="Hono"
      rank="★★"
      tag="経験年数：半年"
      icon="/images/skill/back/hono.svg"
      about="説明"
      personal_experience
    />,
  )
  const summary = screen.getByText("Hono").closest("summary")
  if (!summary) throw new Error("summary not found")
  await userEvent.click(summary)
  expect(screen.getByText("個人開発経験有")).toBeVisible()
  expect(screen.queryByText(/実務経験有/)).not.toBeInTheDocument()
})
