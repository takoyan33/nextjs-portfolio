import BlogPagination from "@/app/blog/_containers/blog-pagination"
import ZennArticleItem from "@/app/blog/_containers/zenn-article-item"
import ZennAsideArticleItem from "@/app/blog/_containers/zenn-aside-article-item"
import { Breadcrumb, LowerTitle } from "@/components/ui"
import { LowerSubTitle } from "@/components/ui/lower-sub-title"
import "@/styles/page/_blog.scss"
import { getPublishedPosts } from "@/utils/blog-posts"
import { logger } from "@/utils/logger"
import { PATH } from "@/utils/path"
import { fetchZennArticles, pickRandomArticles } from "@/utils/zenn"
import type { Metadata } from "next"
import { unstable_noStore as noStore } from "next/cache"
import Link from "next/link"

export const metadata: Metadata = {
  title: "To You Design - Blog",
}

/** リロードごとにおすすめ記事をランダム表示する */
export const dynamic = "force-dynamic"

/** 1ページあたりの記事数 */
const ARTICLES_PER_PAGE = 9

/** おすすめ記事の表示件数 */
const RECOMMENDED_COUNT = 4

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>
}

const Blog = async ({ searchParams }: BlogPageProps) => {
  noStore()

  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(String(pageParam || "1"), 10) || 1)
  const [zennArticles, ownPosts] = await Promise.all([
    fetchZennArticles({ cache: "no-store" }),
    getPublishedPosts(),
  ])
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
  const recommendedArticles = pickRandomArticles(articles, RECOMMENDED_COUNT)

  const totalPages = Math.max(1, Math.ceil(articles.length / ARTICLES_PER_PAGE))
  const validPage = Math.min(currentPage, totalPages)
  const paginatedArticles = articles.slice(
    (validPage - 1) * ARTICLES_PER_PAGE,
    validPage * ARTICLES_PER_PAGE,
  )

  logger.info(
    {
      requestedPage: currentPage,
      validPage,
      totalPages,
      totalArticles: articles.length,
      recommendedIds: recommendedArticles.map((entry) =>
        entry.source === "own" ? entry.post.id : entry.article.id,
      ),
    },
    "/blog rendered",
  )

  return (
    <main>
      <div className="max_width">
        <Breadcrumb items={[{ name: "Blog", link: PATH.BLOG }]} />
      </div>
      <LowerTitle title="Blog" enTitle="ブログ" />
      <div className="blog__layout max_width">
        <div>
          <LowerSubTitle title="Blog" count={articles.length} />

          <div className="blog__List">
            {paginatedArticles.map((entry) =>
              entry.source === "own" ? (
                <article className="zennArticle" key={`own-${entry.post.id}`}>
                  <Link href={`/blog/${entry.post.slug}`}>
                    <div className="zennArticle__content">
                      <p className="zennArticle__date">
                        {new Date(entry.date).toLocaleDateString("ja-JP")}
                      </p>
                      <h3 className="zennArticle__title">{entry.post.title}</h3>
                      <p>{entry.post.summary}</p>
                    </div>
                  </Link>
                </article>
              ) : (
                <ZennArticleItem key={`zenn-${entry.article.id}`} {...entry.article} />
              ),
            )}
          </div>

          <BlogPagination currentPage={validPage} totalPages={totalPages} basePath={PATH.BLOG} />
        </div>
        <div className="blog__aside">
          <h2>おすすめ記事</h2>
          <div className="blog__aside__List">
            {recommendedArticles.map((entry) =>
              entry.source === "own" ? (
                <article className="zennAsideArticle" key={`own-${entry.post.id}`}>
                  <Link href={`/blog/${entry.post.slug}`}>
                    <h3 className="zennAsideArticle__title">{entry.post.title}</h3>
                  </Link>
                </article>
              ) : (
                <ZennAsideArticleItem key={`zenn-${entry.article.id}`} {...entry.article} />
              ),
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default Blog
