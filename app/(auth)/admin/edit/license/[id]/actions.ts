"use server"

import { redirect } from "next/navigation"

import { putAdminResource, revalidateResource } from "@/utils/admin-api"

export async function editPortfolio(formData: FormData, id: number) {
  const title = formData.get("historyTitle") as string
  const date = formData.get("historyDate") as string

  if (isNaN(Number(id))) {
    return { ok: false, error: "Invalid ID" }
  }

  const result = await putAdminResource(`api/v1/licenses/${id}`, {
    id,
    title,
    date,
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

  revalidateResource("licenses", id, [
    "/admin/edit/license",
    `/admin/edit/license/${id}`,
    "/about",
    "/api/licenses",
    `/api/licenses/${id}`,
  ])

  redirect("/admin/edit/license")
}
