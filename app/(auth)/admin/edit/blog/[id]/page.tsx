import { BlogEditor } from "../blog-editor"
import { getAdminPost } from "@/utils/blog-posts"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get("auth_token")?.value
  if (!token) redirect("/admin")
  const post = await getAdminPost(token, (await params).id)
  if (!post) notFound()
  return (
    <main className="max_width">
      <h1>ブログ記事を編集</h1>
      <BlogEditor post={post} />
    </main>
  )
}
