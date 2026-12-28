"use server"

import { redirect } from "next/navigation"

import { putAdminResource, revalidateResource } from "@/utils/admin-api"

export async function ediSkill(formData: FormData, id: number, icon: string) {
  const name = formData.get("skillName") as string
  const rank = formData.get("skillRank") as string
  const about = formData.get("skillAbout") as string

  if (isNaN(Number(id))) {
    return { ok: false, error: "Invalid ID" }
  }

  const result = await putAdminResource(`api/v1/other_skills/${id}`, {
    id,
    name,
    rank,
    about,
    icon,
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

  revalidateResource("otherSkills", id, [
    "/admin/edit/skill",
    "/",
    "/api/skills/other",
    `/api/skills/other/${id}`,
  ])

  redirect("/admin/edit/skill")
}
