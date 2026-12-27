import Link from "next/link"

import styles from "./home-blog.module.scss"

import { formatDate } from "@/hooks/date"

interface HomeBlogItemProps {
  id: number
  title: string
  published_at: Date
  path: string
  liked_count: number
}

/**
 * トップページ用のニュース風ブログ記事
 */
export const HomeBlogItem = ({ id, title, published_at, path, liked_count }: HomeBlogItemProps) => {
  return (
    <article className={styles.homeBlog__item} key={id}>
      <Link href={`https://zenn.dev${path}`} target="_blank" className={styles.homeBlog__link}>
        <span className={styles.homeBlog__meta}>
          <time className={styles.homeBlog__date} dateTime={new Date(published_at).toISOString()}>
            {formatDate(published_at)}
          </time>
          <span className={styles.homeBlog__likes} aria-label={`いいね ${liked_count}件`}>
            ♡{liked_count}
          </span>
        </span>
        <h3 className={styles.homeBlog__title}>{title}</h3>
      </Link>
    </article>
  )
}
