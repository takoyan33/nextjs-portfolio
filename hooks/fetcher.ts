import "server-only"

import { apiErrorStatus, isApiErrorPayload, tagsForBffPath } from "../utils/api-cache"
import { CACHE_OPTIONS } from "../utils/data"

const DEFAULT_TIMEOUT_MS = 55_000

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = "ApiRequestError"
  }
}

const getErrorStatus = (error: unknown) => {
  if (error instanceof DOMException && ["AbortError", "TimeoutError"].includes(error.name)) {
    return 504
  }
  return 503
}

export const fetcher = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  if (!baseUrl) {
    throw new ApiRequestError("API URL is not configured", 503, path)
  }

  // パスからキャッシュタグを付与し、管理画面更新時の updateTag で失効できるようにする。
  // cache を明示指定された場合は next.revalidate と競合するためタグ付与をしない。
  const tags = tagsForBffPath(path)
  const nextOptions =
    options.cache || options.next
      ? options.next
      : { ...CACHE_OPTIONS.next, ...(tags.length > 0 ? { tags } : {}) }

  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...(options.cache ? {} : CACHE_OPTIONS),
      ...options,
      ...(nextOptions ? { next: nextOptions } : {}),
      signal: options.signal ?? AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    })
  } catch (error) {
    if (error instanceof ApiRequestError) throw error
    const status = getErrorStatus(error)
    throw new ApiRequestError(
      status === 504 ? "API request timed out" : "API is temporarily unavailable",
      status,
      path,
      { cause: error },
    )
  }

  if (!response.ok) {
    const errorText = (await response.text()).slice(0, 500)
    throw new ApiRequestError(
      `API request failed with status ${response.status}${errorText ? `: ${errorText}` : ""}`,
      response.status,
      path,
    )
  }

  let data: unknown
  try {
    data = await response.json()
  } catch (error) {
    throw new ApiRequestError("API returned an invalid response", 502, path, { cause: error })
  }

  // HTTP 200 でも本文が { status: "ERROR" }（旧形式の "Not updated" 含む）なら失敗として扱う
  if (isApiErrorPayload(data)) {
    throw new ApiRequestError("API returned an error status", apiErrorStatus(data), path)
  }

  return data as T
}
