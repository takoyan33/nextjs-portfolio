"use server"

import { saveAdminPost } from "@/utils/blog-posts"
import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { randomUUID } from "node:crypto"

export async function saveBlogPost(formData: FormData, id?: number) {
  const token = (await cookies()).get("auth_token")?.value
  if (!token) return { error: "ログインが必要です" }

  try {
    const post = await saveAdminPost(
      token,
      {
        title: String(formData.get("title") ?? ""),
        slug: String(formData.get("slug") ?? ""),
        summary: String(formData.get("summary") ?? ""),
        body_markdown: String(formData.get("body_markdown") ?? ""),
        cover_image_url: String(formData.get("cover_image_url") ?? ""),
        status: formData.get("status") === "published" ? "published" : "draft",
      },
      id,
    )
    revalidatePath("/blog")
    revalidatePath(`/blog/${post.slug}`)
    revalidatePath("/")
    return { id: post.id }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "保存に失敗しました" }
  }
}

export async function prepareBlogImage(contentType: string, byteSize: number) {
  const token = (await cookies()).get("auth_token")?.value
  if (!token) return { error: "ログインが必要です" }
  if (
    !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(contentType) ||
    byteSize > 5_000_000 ||
    byteSize <= 0
  ) {
    return { error: "5MB 以下の JPEG / PNG / WebP / GIF を選択してください" }
  }
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    const key = randomUUID()
    return {
      upload_url: `https://mock-blog-images.example.test/upload/${key}`,
      url: `https://mock-blog-images.example.test/posts/${key}`,
    }
  }
  try {
    const region = process.env.POST_IMAGE_REGION
    const bucket = process.env.POST_IMAGE_BUCKET
    const publicUrl = process.env.POST_IMAGE_PUBLIC_URL
    const accessKeyId = process.env.POST_IMAGE_ACCESS_KEY_ID
    const secretAccessKey = process.env.POST_IMAGE_SECRET_ACCESS_KEY
    if (!region || !bucket || !publicUrl || !accessKeyId || !secretAccessKey)
      throw new Error("Image storage is not configured")
    const client = new S3Client({
      region,
      endpoint: process.env.POST_IMAGE_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.POST_IMAGE_ENDPOINT),
      credentials: { accessKeyId, secretAccessKey },
    })
    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    }[contentType]
    const key = `posts/${randomUUID()}.${extension}`
    const upload_url = await getSignedUrl(
      client,
      new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
      { expiresIn: 300 },
    )
    return { upload_url, url: `${publicUrl.replace(/\/$/, "")}/${key}` }
  } catch {
    return { error: "画像アップロードの準備に失敗しました" }
  }
}
