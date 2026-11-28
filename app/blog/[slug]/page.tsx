import { MarkdownBody } from "@/components/blog/markdown-body"
import { getPublishedPost } from "@/utils/blog-posts"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import "@/styles/page/_blog-article.scss"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  return {
    title: post ? `To You Design - ${post.title}` : "記事が見つかりません",
    description: post?.summary ?? undefined,
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post?.body_markdown) notFound()
  return (
    <main className="max_width blog-post">
      <h1>{post.title}</h1>
      {post.published_at && (
        <time dateTime={post.published_at}>
          {new Date(post.published_at).toLocaleDateString("ja-JP")}
        </time>
      )}
      <MarkdownBody body={post.body_markdown} />
    </main>
  )
}
