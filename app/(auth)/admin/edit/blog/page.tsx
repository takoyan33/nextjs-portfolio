import { getAdminPosts } from "@/utils/blog-posts"
import { cookies } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function AdminBlogPage() {
  const token = (await cookies()).get("auth_token")?.value
  if (!token) redirect("/admin")
  const posts = await getAdminPosts(token)
  return (
    <main className="max_width">
      <h1>ブログ記事</h1>
      <Link href="/admin/edit/blog/new">新規作成</Link>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/edit/blog/${post.id}`}>
              {post.title}（{post.status === "published" ? "公開" : "下書き"}）
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
