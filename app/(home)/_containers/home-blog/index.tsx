import { HomeBlogItem } from "@/app/(home)/_containers/home-blog/home-blog-item"
import styles from "@/app/(home)/_containers/home-blog/home-blog.module.scss"
import { fetchZennArticles } from "@/utils/zenn"
import { getPublishedPosts } from "@/utils/blog-posts"
import Link from "next/link"

const HOME_BLOG_COUNT = 3

/**
 * トップページのブログプレビュー（ニュース風・縦並び）
 */
export const HomeBlog = async () => {
  const [zennArticles, ownPosts] = await Promise.all([fetchZennArticles(), getPublishedPosts()])
  const articles = [
    ...zennArticles.map((article) => ({
      source: "zenn" as const,
      article,
      date: article.published_at,
    })),
    ...ownPosts.map((post) => ({
      source: "own" as const,
      post,
      date: post.published_at ?? post.created_at,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  if (articles.length === 0) {
    return null
  }

  const previewArticles = articles.slice(0, HOME_BLOG_COUNT)

  return (
    <div className={styles.homeBlog__list}>
      {previewArticles.map((entry) =>
        entry.source === "own" ? (
          <article className={styles.homeBlog__item} key={`own-${entry.post.id}`}>
            <Link className={styles.homeBlog__link} href={`/blog/${entry.post.slug}`}>
              <time className={styles.homeBlog__date}>
                {new Date(entry.date).toLocaleDateString("ja-JP")}
              </time>
              <h3 className={styles.homeBlog__title}>{entry.post.title}</h3>
            </Link>
          </article>
        ) : (
          <HomeBlogItem key={`zenn-${entry.article.id}`} {...entry.article} />
        ),
      )}
    </div>
  )
}
