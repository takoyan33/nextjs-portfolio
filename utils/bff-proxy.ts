import "server-only"

import { NextResponse } from "next/server"

import {
  BFF_CACHE_CONTROL,
  BFF_REVALIDATE_SECONDS,
  NO_STORE_CACHE_CONTROL,
  apiCacheTags,
  apiErrorStatus,
  isApiErrorPayload,
  type ApiResource,
} from "./api-cache"

const UPSTREAM_TIMEOUT_MS = 55_000

const errorResponse = (status: number, body: Record<string, unknown>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": NO_STORE_CACHE_CONTROL } })

/**
 * BFF GET の共通プロキシ。
 *
 * - 上流（Rails）への fetch を next.revalidate（12時間=43200秒）+ タグでキャッシュし、
 *   毎回約1秒かかっていた往復を避ける。管理画面更新時はタグ失効で即時反映。
 * - 成功時は CDN 向け Cache-Control（s-maxage）を付ける。
 * - バックエンドのエラーはステータスを保持して返し、本文が
 *   { status: "ERROR" } の場合は 200 でもエラーとして扱う。
 *   旧実装の詳細系ルートが catch 時に 200 で { error } を返していた問題も解消する。
 */
export const proxyBffGet = async (
  resource: ApiResource,
  upstreamPath: string,
  id?: string,
): Promise<NextResponse> => {
  const baseUrl = process.env.BASE_API_URL
  if (!baseUrl) {
    return errorResponse(500, { status: "ERROR", error: "Missing API_URL environment variable" })
  }

  let response: Response
  try {
    response = await fetch(`${baseUrl}${upstreamPath}`, {
      next: { revalidate: BFF_REVALIDATE_SECONDS, tags: apiCacheTags(resource, id) },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    })
  } catch (error) {
    console.error("Error fetching data:", error)
    const isTimeout =
      error instanceof DOMException && ["AbortError", "TimeoutError"].includes(error.name)
    return errorResponse(isTimeout ? 504 : 502, {
      status: "ERROR",
      error: "Failed to fetch data",
    })
  }

  const data: unknown = await response.json().catch(() => undefined)

  if (!response.ok || isApiErrorPayload(data)) {
    const status = response.ok ? apiErrorStatus(data) : response.status
    const body =
      data && typeof data === "object"
        ? (data as Record<string, unknown>)
        : { status: "ERROR", error: `API request failed with status ${response.status}` }
    return errorResponse(status, body)
  }

  return NextResponse.json(data, {
    status: response.status,
    headers: { "Cache-Control": BFF_CACHE_CONTROL },
  })
}

/** 詳細系ルートの id 検証（数値IDのみ許可） */
export const isValidResourceId = (id: string | undefined): id is string =>
  Boolean(id && /^\d+$/.test(id))

export const invalidIdResponse = () => errorResponse(400, { status: "ERROR", error: "Invalid id" })
