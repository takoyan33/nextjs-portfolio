import { invalidIdResponse, isValidResourceId, proxyBffGet } from "@/utils/bff-proxy"

// 上流 fetch の revalidate（utils/bff-proxy）と揃えた ISR 間隔。
// force-dynamic は付けない（付けると fetch キャッシュが無効化される）。
export const revalidate = 43200

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isValidResourceId(id)) {
    return invalidIdResponse()
  }
  return proxyBffGet("frontSkills", `api/v1/front_skills/${id}/`, id)
}
