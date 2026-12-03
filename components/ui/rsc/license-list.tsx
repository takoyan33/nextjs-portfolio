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

  return (
    <table className="license__table">
      <tbody>
        <tr>
          <th className="license__table-th">日付</th>
          <th className="license__table-th">資格名</th>
        </tr>
        {licenses.length === 0 && (
          <tr>
            <td className="license__table-td" colSpan={2}>
              データはありません
            </td>
          </tr>
        )}
        {licenses.map((license) => (
          <tr key={license.id} className="license__table-tr">
            <td className="license__table-td">{license.date}</td>
            <td className="license__table-td">{license.title}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
