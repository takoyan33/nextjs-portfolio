import { afterEach, beforeAll, describe, expect, test, vi } from "vitest"

import { GET as getHistory } from "@/app/api/histories/[id]/route"
import { GET as getHistories } from "@/app/api/histories/route"
import { BFF_CACHE_CONTROL } from "@/utils/api-cache"

const mockFetch = vi.fn()

beforeAll(() => {
  process.env.BASE_API_URL = "http://localhost:3000/"
  vi.stubGlobal("fetch", mockFetch)
})

afterEach(() => {
  vi.clearAllMocks()
})

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })

describe("BFF GET プロキシ", () => {
  test("成功時は revalidate+タグ付きで上流を呼び、Cache-Control を付ける", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "SUCCESS", data: [] }))

    const response = await getHistories()

    expect(response.status).toBe(200)
    expect(response.headers.get("Cache-Control")).toBe(BFF_CACHE_CONTROL)
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/v1/histories",
      expect.objectContaining({
        next: { revalidate: 43200, tags: ["api:histories"] },
      }),
    )
  })

  test("詳細は一覧タグと詳細タグの両方を付ける", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "SUCCESS", data: { id: 3 } }))

    const response = await getHistory(new Request("http://localhost/api/histories/3"), {
      params: Promise.resolve({ id: "3" }),
    })

    expect(response.status).toBe(200)
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/v1/histories/3/",
      expect.objectContaining({
        next: { revalidate: 43200, tags: ["api:histories", "api:histories:3"] },
      }),
    )
  })

  test("数値でない id は上流を呼ばず 400 を返す", async () => {
    const response = await getHistory(new Request("http://localhost/api/histories/abc"), {
      params: Promise.resolve({ id: "abc" }),
    })

    expect(response.status).toBe(400)
    expect(mockFetch).not.toHaveBeenCalled()
    expect(await response.json()).toEqual({ status: "ERROR", error: "Invalid id" })
  })

  test("バックエンドの 422 + ERROR はステータスを保持して返す", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({ status: "ERROR", message: "Title can't be blank" }, 422),
    )

    const response = await getHistories()

    expect(response.status).toBe(422)
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    expect(await response.json()).toEqual({
      status: "ERROR",
      message: "Title can't be blank",
    })
  })

  test("HTTP 200 でも本文が ERROR なら 422 として返す", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "ERROR", message: "failed" }))

    const response = await getHistories()

    expect(response.status).toBe(422)
  })

  test("上流 404 は 404 のまま返す（200 に潰さない）", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "ERROR", error: "Not found" }, 404))

    const response = await getHistory(new Request("http://localhost/api/histories/999"), {
      params: Promise.resolve({ id: "999" }),
    })

    expect(response.status).toBe(404)
  })

  test("ネットワークエラーは 502、タイムアウトは 504", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("fetch failed"))
    expect((await getHistories()).status).toBe(502)

    mockFetch.mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"))
    expect((await getHistories()).status).toBe(504)
  })
})

describe("全BFFルートのキャッシュ設定", () => {
  const routeModules = [
    "@/app/api/histories/route",
    "@/app/api/histories/[id]/route",
    "@/app/api/jobs/route",
    "@/app/api/jobs/[id]/route",
    "@/app/api/licenses/route",
    "@/app/api/licenses/[id]/route",
    "@/app/api/portfolios/route",
    "@/app/api/portfolios/[id]/route",
    "@/app/api/profiles/route",
    "@/app/api/skills/front/route",
    "@/app/api/skills/front/[id]/route",
    "@/app/api/skills/back/route",
    "@/app/api/skills/back/[id]/route",
    "@/app/api/skills/infra/route",
    "@/app/api/skills/infra/[id]/route",
    "@/app/api/skills/other/route",
    "@/app/api/skills/other/[id]/route",
  ]

  test.each(routeModules)("%s は revalidate=43200 で force-dynamic でない", async (path) => {
    const mod = (await import(/* @vite-ignore */ path)) as Record<string, unknown>
    expect(mod.revalidate).toBe(43200)
    expect(mod.dynamic).toBeUndefined()
  })
})
