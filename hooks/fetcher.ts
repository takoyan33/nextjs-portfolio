import "server-only"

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

  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...CACHE_OPTIONS,
      ...options,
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

  try {
    return await response.json()
  } catch (error) {
    throw new ApiRequestError("API returned an invalid response", 502, path, { cause: error })
  }
}
