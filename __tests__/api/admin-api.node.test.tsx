import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  cookieValue: undefined as string | undefined,
  updateTag: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`)
  }),
}))

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "auth_token" && mocks.cookieValue ? { value: mocks.cookieValue } : undefined,
  }),
}))

vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
  revalidatePath: mocks.revalidatePath,
}))

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}))

import { editPortfolio as editHistory } from "@/app/(auth)/admin/edit/history/[id]/actions"
import { putAdminResource } from "@/utils/admin-api"

const mockFetch = vi.fn()

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })

beforeEach(() => {
  process.env.BASE_API_URL = "http://localhost:3000/"
  mocks.cookieValue = "test-jwt"
  vi.stubGlobal("fetch", mockFetch)
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe("putAdminResource（JWT転送とエラー判定）", () => {
  test("Cookie の JWT を Authorization: Bearer で転送する", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "SUCCESS", data: { id: 1 } }))

    const result = await putAdminResource("api/v1/histories/1", { id: 1, title: "t" })

    expect(result.ok).toBe(true)
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/v1/histories/1",
      expect.objectContaining({
        method: "PUT",
        headers: expect.objectContaining({
          Authorization: "Bearer test-jwt",
          "Content-Type": "application/json",
        }),
        cache: "no-store",
      }),
    )
  })

  test("トークンがない場合は上流を呼ばず 401", async () => {
    mocks.cookieValue = undefined

    const result = await putAdminResource("api/v1/histories/1", { id: 1 })

    expect(result).toEqual({ ok: false, status: 401 })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  test("422 + ERROR は失敗として扱う", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "ERROR", message: "invalid" }, 422))

    const result = await putAdminResource("api/v1/histories/1", { id: 1 })

    expect(result.ok).toBe(false)
    expect(result.status).toBe(422)
  })

  test("401（認証必須化後の未認証）は失敗として扱う", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "ERROR", error: "Unauthorized" }, 401))

    const result = await putAdminResource("api/v1/histories/1", { id: 1 })

    expect(result.ok).toBe(false)
    expect(result.status).toBe(401)
  })

  test("旧形式 200 + SUCCESS / Not updated も失敗として扱う", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "SUCCESS", message: "Not updated" }))

    const result = await putAdminResource("api/v1/histories/1", { id: 1 })

    expect(result.ok).toBe(false)
    expect(result.status).toBe(422)
  })

  test("ネットワークエラーは 503", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("fetch failed"))

    const result = await putAdminResource("api/v1/histories/1", { id: 1 })

    expect(result).toEqual({ ok: false, status: 503 })
  })
})

describe("管理画面 Server Action（history）", () => {
  const formData = () => {
    const fd = new FormData()
    fd.set("historyTitle", "タイトル")
    fd.set("historyDate", "2026-12-28")
    fd.set("historyBody", "本文")
    return fd
  }

  test("成功時はタグ・パスを失効させてリダイレクトする", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "SUCCESS", data: { id: 1 } }))

    await expect(editHistory(formData(), 1)).rejects.toThrow("REDIRECT:/admin/edit/history")

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/v1/histories/1",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-jwt" }),
      }),
    )
    expect(mocks.updateTag).toHaveBeenCalledWith("api:histories")
    expect(mocks.updateTag).toHaveBeenCalledWith("api:histories:1")
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/edit/history")
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/api/histories")
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/")
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/about")
  })

  test("422 の場合はリダイレクトせずエラーを返し、キャッシュも失効させない", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ status: "ERROR", message: "invalid" }, 422))

    const result = await editHistory(formData(), 1)

    expect(result).toEqual({ ok: false, error: "更新に失敗しました。" })
    expect(mocks.updateTag).not.toHaveBeenCalled()
    expect(mocks.revalidatePath).not.toHaveBeenCalled()
  })

  test("トークンなしの場合は再ログインを促す", async () => {
    mocks.cookieValue = undefined

    const result = await editHistory(formData(), 1)

    expect(result.ok).toBe(false)
    expect(result.error).toContain("ログイン")
    expect(mockFetch).not.toHaveBeenCalled()
  })
})
