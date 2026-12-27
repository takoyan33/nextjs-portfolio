import { notFound } from "next/navigation"

import EditDetail from "./edit-detail"

import { fetchLicense } from "@/hooks/fetch"

export default async function License({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const license = await fetchLicense(id)

  if (license.status == 404 || !license.data) {
    notFound()
  }

  return <EditDetail license={license.data} />
}
