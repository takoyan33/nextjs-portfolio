import { afterEach, describe, expect, test, vi } from "vitest"

import { fetcher } from "@/hooks/fetcher"

describe("fetcher", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  test("成功レスポンスのJSONを返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ data: [1] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await expect(fetcher<{ data: number[] }>("api/portfolios")).resolves.toEqual({ data: [1] })
  })

  test("404をリダイレクトせずステータス付きエラーとして返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("Not Found", { status: 404 }))

    await expect(fetcher("api/portfolios/999")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 404,
      path: "api/portfolios/999",
    })
  })

  test("ネットワーク障害を503として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"))

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      status: 503,
    })
  })

  test("バックエンドの500をそのままステータス付きエラーとして返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Internal Server Error", { status: 500 }),
    )

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 500,
      path: "api/portfolios",
    })
  })

  test("タイムアウトを504として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new DOMException("The operation timed out", "TimeoutError"),
    )

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 504,
      path: "api/portfolios",
    })
  })
})
