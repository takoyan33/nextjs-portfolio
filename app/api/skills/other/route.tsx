import { proxyBffGet } from "@/utils/bff-proxy"

// 上流 fetch の revalidate（utils/bff-proxy）と揃えた ISR 間隔。
// force-dynamic は付けない（付けると fetch キャッシュが無効化される）。
export const revalidate = 43200

export async function GET() {
  return proxyBffGet("otherSkills", "api/v1/other_skills")
}
