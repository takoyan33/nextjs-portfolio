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

  if (licenses.length === 0) {
    return <p className="license__empty">データはありません</p>
  }

  return (
    <ul className="license__list">
      {licenses.map((license) => (
        <li key={license.id} className="license__item">
          <span className="license__date">{license.date}</span>
          <span className="license__title">{license.title}</span>
          {license.title.includes("AWS") && <span className="license__badge">AWS</span>}
        </li>
      ))}
    </ul>
  )
}
