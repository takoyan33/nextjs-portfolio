import type { ResponsePortfolios } from "../types"
import { apiErrorStatus, isApiErrorPayload } from "../utils/api-cache"
import { CACHE_OPTIONS } from "../utils/data"

/**
 * フロントエンドのポートフォリオの取得
 * @returns {ResponsePortfolios}
 */
export const fetchPortfoliosFront = async (): Promise<ResponsePortfolios> => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/portfolios`, CACHE_OPTIONS)
  const data: unknown = await response.json().catch(() => undefined)
  if (!response.ok || isApiErrorPayload(data)) {
    throw new Error(
      `API request failed with status ${response.ok ? apiErrorStatus(data) : response.status}`,
    )
  }
  return data as ResponsePortfolios
}
