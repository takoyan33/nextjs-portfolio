import styles from "@/components/ui/css/timeline.module.scss"
import { Timeline } from "@/components/ui/timeline"
import { fetchHistories } from "@/hooks/fetch"
import historiesData from "@/public/mock/api/histories/index.json"
import { logger } from "@/utils/logger"

/**
 * 経歴のタイムライン
 */
export const CareerHistoryTimeline = async () => {
  let histories = historiesData

  try {
    const json = await fetchHistories()
    histories = Array.isArray(json.data) ? json.data : []
    logger.info({ length: histories.length, data: histories[0], status: json.status }, "/histories")
  } catch (error) {
    logger.warn({ error }, "Histories API is unavailable; using static fallback data")
  }

  return (
    <div className={`${styles.timeline} ${styles.historyTimeline}`}>
      <dl>
        {histories.map((history) => (
          <Timeline
            key={history.id}
            title={history.title}
            date={history.date}
            body={history.body}
          />
        ))}
      </dl>
    </div>
  )
}
