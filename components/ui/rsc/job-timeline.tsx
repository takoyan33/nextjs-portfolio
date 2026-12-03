import { Timeline } from "@/components/ui"
import styles from "@/components/ui/css/timeline.module.scss"
import { fetchJobs } from "@/hooks/fetch"
import jobsData from "@/public/mock/api/jobs/index.json"
import { logger } from "@/utils/logger"

/**
 * 職歴のタイムライン
 */
export const JobTimeline = async () => {
  let jobs = jobsData

  try {
    const data = await fetchJobs()
    jobs = data.data ?? []
    logger.info({ length: jobs.length, data: jobs[0], status: data.status }, "/job")
  } catch (error) {
    logger.warn({ error }, "Jobs API is unavailable; using static fallback data")
  }

  return (
    <div className={styles.timeline}>
      <dl>
        {jobs.length === 0 && <dt className="job__table-td">データはありません</dt>}
        {jobs.map((job) => (
          <Timeline key={job.id} title={job.title} date={job.date} body={job.body} />
        ))}
      </dl>
    </div>
  )
}
