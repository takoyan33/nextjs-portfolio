import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchFrontSkill } from "@/hooks/fetch"

export default async function Skill({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const skill = await fetchFrontSkill(id)

  if (skill.status == 404 || !skill.data) {
    notFound()
  }

  return <EditDetail skill={skill.data} />
}
