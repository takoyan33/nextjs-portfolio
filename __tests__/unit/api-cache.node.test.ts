import { describe, expect, test } from "vitest"

import {
  BFF_CACHE_CONTROL,
  BFF_REVALIDATE_SECONDS,
  apiCacheTags,
  apiErrorStatus,
  isApiErrorPayload,
  tagsForBffPath,
} from "@/utils/api-cache"

describe("api-cache", () => {
  test("revalidate は 60〜300 秒の範囲", () => {
    expect(BFF_REVALIDATE_SECONDS).toBeGreaterThanOrEqual(60)
    expect(BFF_REVALIDATE_SECONDS).toBeLessThanOrEqual(300)
    expect(BFF_CACHE_CONTROL).toContain(`s-maxage=${BFF_REVALIDATE_SECONDS}`)
  })

  test("一覧・詳細タグを生成する", () => {
    expect(apiCacheTags("histories")).toEqual(["api:histories"])
    expect(apiCacheTags("histories", 3)).toEqual(["api:histories", "api:histories:3"])
    expect(apiCacheTags("frontSkills", "2")).toEqual(["api:skills/front", "api:skills/front:2"])
  })

  test("BFFパスからタグを導く", () => {
    expect(tagsForBffPath("api/portfolios")).toEqual(["api:portfolios"])
    expect(tagsForBffPath("api/portfolios/9")).toEqual(["api:portfolios", "api:portfolios:9"])
    expect(tagsForBffPath("api/skills/infra/1")).toEqual(["api:skills/infra", "api:skills/infra:1"])
    expect(tagsForBffPath("api/unknown")).toEqual([])
    expect(tagsForBffPath("other/path")).toEqual([])
  })

  test("新エラー形式（status: ERROR）を失敗と判定する", () => {
    expect(isApiErrorPayload({ status: "ERROR", message: "invalid" })).toBe(true)
    expect(apiErrorStatus({ status: "ERROR" })).toBe(422)
  })

  test("旧形式の更新失敗（SUCCESS + Not updated）も失敗と判定する", () => {
    expect(isApiErrorPayload({ status: "SUCCESS", message: "Not updated" })).toBe(true)
  })

  test("成功・statusなしペイロードは失敗と判定しない", () => {
    expect(isApiErrorPayload({ status: "SUCCESS", data: [] })).toBe(false)
    expect(isApiErrorPayload({ token: "x", user: {} })).toBe(false)
    expect(isApiErrorPayload(null)).toBe(false)
    expect(isApiErrorPayload([1, 2])).toBe(false)
  })

  test("数値statusのエラーも判定する", () => {
    expect(isApiErrorPayload({ status: 404 })).toBe(true)
    expect(apiErrorStatus({ status: 404 })).toBe(404)
  })
})
