import { describe, expect, test } from "vitest"

import { formatDate } from "@/hooks/date"

describe("formatDate", () => {
  test("ISO文字列をYYYY年MM月DD日形式に変換する", () => {
    expect(formatDate("2026-09-22T00:00:00.000Z")).toBe("2026年09月22日")
  })

  test("UTCの深夜は日本時間で翌日として表示する（タイムゾーン境界）", () => {
    // UTC 2026-09-22 16:00 = JST 2026-09-23 01:00
    expect(formatDate("2026-09-22T16:00:00.000Z")).toBe("2026年09月23日")
    // UTC 2026-09-22 14:59 = JST 2026-09-22 23:59
    expect(formatDate("2026-09-22T14:59:00.000Z")).toBe("2026年09月22日")
  })

  test("年越しの境界でも日本時間で表示する", () => {
    // UTC 2026-12-31 15:00 = JST 2027-01-01 00:00
    expect(formatDate("2026-12-31T15:00:00.000Z")).toBe("2027年01月01日")
  })

  test("Dateオブジェクトも受け付ける", () => {
    expect(formatDate(new Date("2026-06-14T03:00:00.000Z"))).toBe("2026年06月14日")
  })

  test("月・日はゼロ埋めされる", () => {
    expect(formatDate("2026-01-05T03:00:00.000Z")).toBe("2026年01月05日")
  })

  test("不正な日付文字列はInvalid Dateになる", () => {
    expect(formatDate("not-a-date")).toBe("Invalid Date")
  })
})
