import { afterEach, beforeAll, describe, expect, test, vi } from "vitest"

import { GET } from "@/app/api/licenses/route"

// 環境変数のモック
const mockEnv = {
  BASE_API_URL: "http://localhost:3000/",
}

// fetchのモック
const mockFetch = vi.fn()

beforeAll(() => {
  process.env.BASE_API_URL = mockEnv.BASE_API_URL
  vi.stubGlobal("fetch", mockFetch)
})

afterEach(() => {
  vi.clearAllMocks()
})

describe("GET /api/licenses", () => {
  test("正常なレスポンスを返すこと", async () => {
    const mockData = [
      {
        id: "1",
        date: "2023-01-01",
        title: "AWS認定ソリューションアーキテクト",
      },
      { id: "2", date: "2023-02-01", title: "AWS認定デベロッパー" },
      {
        id: "3",
        date: "2023-03-01",
        title: "AWS認定SysOpsアドミニストレーター",
      },
    ]

    // fetch をモック化
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockData),
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual(mockData)
    expect(mockFetch).toHaveBeenCalledWith(
      `${process.env.BASE_API_URL}api/v1/licenses`,
      expect.objectContaining({ next: expect.objectContaining({ revalidate: 43200 }) }),
    )
  })

  test("APIエラー時に適切なエラーレスポンスを返すこと", async () => {
    mockFetch.mockRejectedValueOnce(new Error("API request failed"))

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(502)
    expect(data).toEqual({ status: "ERROR", error: "Failed to fetch data" })
  })
})
