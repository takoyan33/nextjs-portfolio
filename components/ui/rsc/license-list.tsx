import { fetchLicenses } from "@/hooks/fetch"
import licensesData from "@/public/mock/api/licenses/index.json"
import { logger } from "@/utils/logger"

/**
 * 資格のタイムライン
 */
export const LicenseList = async () => {
  let licenses = licensesData

  try {
    const data = await fetchLicenses()
    licenses = data.data ?? []
    logger.info({ length: licenses.length, data: licenses[0], status: data.status }, "/licenses")
  } catch (error) {
    logger.warn({ error }, "Licenses API is unavailable; using static fallback data")
  }

  // 左側（上）が最新になるよう、日付の新しい順に並べる
  const sortedLicenses = [...licenses].sort(
    (a, b) => parseLicenseDate(b.date) - parseLicenseDate(a.date),
  )

  if (sortedLicenses.length === 0) {
    return <p className="license__empty">データはありません</p>
  }

  return (
    <ul className="license__list">
      {sortedLicenses.map((license) => (
        <li key={license.id} className="license__item">
          <span className="license__date">{license.date}</span>
          <span className="license__title">{license.title}</span>
        </li>
      ))}
    </ul>
  )
}

/** "2026年11月" / "2023-01-01" 形式の日付を比較用の数値にする */
const parseLicenseDate = (date: string): number => {
  const japanese = date.match(/(\d{4})年(\d{1,2})月/)
  if (japanese) {
    return Number(japanese[1]) * 100 + Number(japanese[2])
  }
  const iso = date.match(/(\d{4})-(\d{1,2})/)
  if (iso) {
    return Number(iso[1]) * 100 + Number(iso[2])
  }
  return 0
}
