"use server"

import { redirect } from "next/navigation"

import { putAdminResource, revalidateResource } from "@/utils/admin-api"

export async function editPortfolio(formData: FormData, id: number) {
  const title = formData.get("historyTitle") as string
  const date = formData.get("historyDate") as string
  const body = formData.get("historyBody") as string

  if (isNaN(Number(id))) {
    return { ok: false, error: "Invalid ID" }
  }

  const result = await putAdminResource(`api/v1/histories/${id}`, {
    id,
    title,
    date,
    body,
  })

  if (!result.ok) {
    return {
      ok: false,
      error:
        result.status === 401
          ? "ログインの有効期限が切れました。再度ログインしてください。"
          : "更新に失敗しました。",
    }
  }

  revalidateResource("histories", id, [
    "/admin/edit/history",
    `/admin/edit/history/${id}`,
    "/",
    "/about",
    "/api/histories",
    `/api/histories/${id}`,
  ])

  redirect("/admin/edit/history")
}
