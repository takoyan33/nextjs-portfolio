import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchJob } from "@/hooks/fetch"

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const history = await fetchJob(id)

  if (history.status == 404 || !history.data) {
    notFound()
  }

  return <EditDetail history={history.data} />
}
