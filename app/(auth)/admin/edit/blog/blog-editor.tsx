"use client"

import { MarkdownBody } from "@/components/blog/markdown-body"
import type { BlogPost } from "@/utils/blog-posts"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { prepareBlogImage, saveBlogPost } from "./actions"

export function BlogEditor({ post }: { post?: BlogPost }) {
  const router = useRouter()
  const [body, setBody] = useState(post?.body_markdown ?? "")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function uploadImage(file: File) {
    setUploading(true)
    setError("")
    const prepared = await prepareBlogImage(file.type, file.size)
    if ("error" in prepared) {
      setError(prepared.error ?? "画像アップロードに失敗しました")
      setUploading(false)
      return
    }
    try {
      const response = await fetch(prepared.upload_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      })
      if (!response.ok) throw new Error("画像アップロードに失敗しました")
      setBody((current) => `${current}\n\n![画像の説明](${prepared.url})\n`)
    } catch {
      setError("画像アップロードに失敗しました。ストレージの CORS 設定も確認してください")
    } finally {
      setUploading(false)
    }
  }

  async function submit(formData: FormData) {
    setSaving(true)
    setError("")
    const result = await saveBlogPost(formData, post?.id)
    setSaving(false)
    if (result.error) return setError(result.error)
    router.push("/admin/edit/blog")
    router.refresh()
  }

  return (
    <form action={submit} className="blog-editor">
      <label>
        記事タイトル
        <input name="title" required maxLength={200} defaultValue={post?.title} />
      </label>
      <label>
        slug（英数字とハイフン）
        <input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={post?.slug} />
      </label>
      <label>
        概要
        <textarea name="summary" maxLength={500} defaultValue={post?.summary ?? ""} />
      </label>
      <label>
        一覧画像 URL
        <input name="cover_image_url" type="url" defaultValue={post?.cover_image_url ?? ""} />
      </label>
      <label>
        本文（Markdown。例: ### 見出し、![説明](https://.../image.webp)）
        <textarea
          name="body_markdown"
          rows={20}
          maxLength={100000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>
      <label>
        本文画像（5MB 以下、複数枚可）
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={async (event) => {
            for (const file of Array.from(event.target.files ?? [])) await uploadImage(file)
            event.target.value = ""
          }}
        />
      </label>
      {uploading && <p>画像をアップロード中...</p>}
      <label>
        公開状態
        <select name="status" defaultValue={post?.status ?? "draft"}>
          <option value="draft">下書き</option>
          <option value="published">公開</option>
        </select>
      </label>
      <button type="submit" disabled={saving}>
        {saving ? "保存中..." : "保存"}
      </button>
      {error && <p role="alert">{error}</p>}
      <h2>プレビュー</h2>
      <MarkdownBody body={body} />
    </form>
  )
}
