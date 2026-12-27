import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchInfraSkill } from "@/hooks/fetch"

export default async function Skill({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const skill = await fetchInfraSkill(id)

  if (skill.status == 404 || !skill.data) {
    notFound()
  }

  return <EditDetail skill={skill.data} />
}
