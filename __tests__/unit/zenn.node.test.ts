import { afterEach, describe, expect, it, vi } from "vitest"

import { fetchZennArticles, pickRandomArticles, ZENN_API_URL } from "@/utils/zenn"

describe("pickRandomArticles", () => {
  it("指定件数以下の場合は全件返す", () => {
    const articles = [{ id: 1 }, { id: 2 }]
    expect(pickRandomArticles(articles, 4)).toEqual(articles)
  })

  it("指定件数分を返す", () => {
    const articles = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }]
    const result = pickRandomArticles(articles, 3)
    expect(result).toHaveLength(3)
    expect(result.every((item) => articles.includes(item))).toBe(true)
  })

  it("元の配列を変更しない", () => {
    const articles = [{ id: 1 }, { id: 2 }, { id: 3 }]
    const original = [...articles]
    pickRandomArticles(articles, 2)
    expect(articles).toEqual(original)
  })
})

describe("pickRandomArticles 境界値", () => {
  it("空配列の場合は空配列を返す", () => {
    expect(pickRandomArticles([], 3)).toEqual([])
  })

  it("countが0の場合は空配列を返す", () => {
    expect(pickRandomArticles([{ id: 1 }, { id: 2 }], 0)).toEqual([])
  })

  it("countが件数と等しい場合は全件返す", () => {
    const articles = [{ id: 1 }, { id: 2 }, { id: 3 }]
    expect(pickRandomArticles(articles, 3)).toEqual(articles)
  })

  it("重複なく指定件数を返す", () => {
    const articles = Array.from({ length: 20 }, (_, i) => ({ id: i }))
    const result = pickRandomArticles(articles, 5)
    expect(new Set(result.map((a) => a.id)).size).toBe(5)
  })
})

describe("fetchZennArticles", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const article = (id: number, published_at: string) => ({
    id,
    title: `記事${id}`,
    path: `/643866/articles/${id}`,
    published_at,
    liked_count: id,
  })

  it("新しい順にソートして返す", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          articles: [
            article(1, "2026-05-25T00:00:00.000Z"),
            article(2, "2026-09-22T00:00:00.000Z"),
            article(3, "2026-06-14T00:00:00.000Z"),
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    )

    const result = await fetchZennArticles()
    expect(result.map((a) => a.id)).toEqual([2, 3, 1])
  })

  it("Zenn APIのURLへリクエストする", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ articles: [] }), { status: 200 }))

    await fetchZennArticles()
    expect(fetchMock).toHaveBeenCalledWith(ZENN_API_URL, expect.anything())
    expect(ZENN_API_URL).toContain("https://zenn.dev/api/articles?username=")
  })

  it("cache: no-store を指定するとそのまま渡す", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ articles: [] }), { status: 200 }))

    await fetchZennArticles({ cache: "no-store" })
    expect(fetchMock).toHaveBeenCalledWith(ZENN_API_URL, { cache: "no-store" })
  })

  it("revalidateを指定するとその秒数でキャッシュする", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ articles: [] }), { status: 200 }))

    await fetchZennArticles({ revalidate: 3600 })
    expect(fetchMock).toHaveBeenCalledWith(ZENN_API_URL, { next: { revalidate: 3600 } })
  })

  it("liked_countが欠けている記事は0にフォールバックする", async () => {
    const { liked_count: _omit, ...withoutLikes } = article(1, "2026-01-01T00:00:00.000Z")
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ articles: [withoutLikes] }), { status: 200 }),
    )

    const result = await fetchZennArticles()
    expect(result[0].liked_count).toBe(0)
  })

  it("HTTPエラー時は空配列を返す（例外を投げない）", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("error", { status: 500 }))

    await expect(fetchZennArticles()).resolves.toEqual([])
  })

  it("ネットワークエラー時は空配列を返す（例外を投げない）", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"))

    await expect(fetchZennArticles()).resolves.toEqual([])
  })

  it("articlesが欠けているレスポンスでは空配列を返す", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({}), { status: 200 }),
    )

    await expect(fetchZennArticles()).resolves.toEqual([])
  })
})
