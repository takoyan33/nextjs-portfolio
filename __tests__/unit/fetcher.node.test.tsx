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

  test("API URLが未設定の場合は503として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "")

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 503,
      path: "api/portfolios",
    })
  })

  test("JSONでない成功レスポンスは502として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<html>not json</html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    )

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 502,
    })
  })

  test("AbortErrorは504として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new DOMException("The operation was aborted", "AbortError"),
    )

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({ status: 504 })
  })

  test("エラー本文が長い場合はメッセージが切り詰められる", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("x".repeat(2000), { status: 500 }))

    const error = await fetcher("api/portfolios").catch((e: unknown) => e)
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message.length).toBeLessThan(600)
  })

  test("optionsでcacheやsignalを上書きできる", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }))
    const controller = new AbortController()

    await fetcher("api/portfolios", { cache: "no-store", signal: controller.signal })

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.test/api/portfolios",
      expect.objectContaining({ cache: "no-store", signal: controller.signal }),
    )
  })
  test("HTTP 200でも本文がERRORなら422として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "ERROR", message: "failed" }), { status: 200 }),
    )

    await expect(fetcher("api/portfolios")).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 422,
      path: "api/portfolios",
    })
  })

  test("旧形式のNot updatedも失敗として返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "SUCCESS", message: "Not updated" }), {
        status: 200,
      }),
    )

    await expect(fetcher("api/histories/1")).rejects.toMatchObject({ status: 422 })
  })

  test("パスに応じたキャッシュタグとrevalidateを付ける", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test/")
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ status: "SUCCESS", data: {} }), { status: 200 }),
      )

    await fetcher("api/skills/front/2")

    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.test/api/skills/front/2",
      expect.objectContaining({
        next: { revalidate: 43200, tags: ["api:skills/front", "api:skills/front:2"] },
      }),
    )
  })
})
