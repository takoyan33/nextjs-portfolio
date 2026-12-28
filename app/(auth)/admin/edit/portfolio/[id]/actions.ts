"use server"

import { randomUUID } from "node:crypto"

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { putAdminResource, revalidateResource } from "@/utils/admin-api"

export async function editPortfolio(
  formData: FormData,
  id: number,
  aboutImg: string,
  appealImg: string,
  functionImg: string,
) {
  const name = formData.get("portfolioName") as string
  const date = formData.get("portfolioDate") as string
  const tag = (formData.get("portfolioTag") as string)?.split(",").map((v) => v.trim())
  const front_url = formData.get("portfolioFront_url") as string
  const back_url = formData.get("portfolioBack_url") as string
  const front_github = formData.get("portfolioFront_github") as string
  const back_github = formData.get("portfolioBack_github") as string
  const color = formData.get("portfolioColor") as string
  const about = (formData.get("portfolioAbout") as string) ?? ""
  const functionText = formData.get("portfolioFunction") as string
  const appeal = formData.get("portfolioAppeal") as string
  const body_markdown = String(formData.get("body_markdown") ?? "")
  const front_skill = (formData.get("portfolioFront_skill") as string)
    ?.split(",")
    .map((v) => v.trim())
  const back_skill = (formData.get("portfolioBack_skill") as string)
    ?.split(",")
    .map((v) => v.trim())
  const infra_skill = (formData.get("portfolioInfra_skill") as string)
    ?.split(",")
    .map((v) => v.trim())
  const time = formData.get("portfolioTime") as string

  if (isNaN(Number(id))) {
    return { ok: false, error: "Invalid ID" }
  }

  const result = await putAdminResource(`api/v1/portfolios/${id}`, {
    id,
    name,
    date,
    tag,
    front_url,
    back_url,
    front_github,
    back_github,
    color,
    about,
    aboutImg,
    appeal,
    appealImg,
    body_markdown,
    function: functionText,
    functionImg,
    front_skill,
    back_skill,
    infra_skill,
    time,
  })

  // ✅ エラーならデータを返す（redirectしない）
  if (!result.ok) {
    return {
      ok: false,
      error:
        result.status === 401
          ? "ログインの有効期限が切れました。再度ログインしてください。"
          : "更新に失敗しました。",
    }
  }
  revalidateResource("portfolios", id, [
    "/admin/edit/portfolio",
    `/admin/edit/portfolio/${id}`,
    "/",
    "/portfolios",
    `/portfolios/${id}`,
    "/api/portfolios",
    `/api/portfolios/${id}`,
  ])

  // ✅ 成功時のみリダイレクト
  redirect("/admin/edit/portfolio")
}

export async function preparePortfolioImage(contentType: string, byteSize: number) {
  const token = (await cookies()).get("auth_token")?.value
  if (!token) return { error: "ログインが必要です" }

  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  }
  if (!extensions[contentType] || byteSize <= 0 || byteSize > 5_000_000) {
    return { error: "5MB 以下の JPEG / PNG / WebP / GIF を選択してください" }
  }

  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    const key = randomUUID()
    return { upload_url: "", url: `https://mock-images.example.test/portfolios/${key}` }
  }

  try {
    const region = process.env.POST_IMAGE_REGION
    const bucket = process.env.POST_IMAGE_BUCKET
    const publicUrl = process.env.POST_IMAGE_PUBLIC_URL
    const accessKeyId = process.env.POST_IMAGE_ACCESS_KEY_ID
    const secretAccessKey = process.env.POST_IMAGE_SECRET_ACCESS_KEY
    if (!region || !bucket || !publicUrl || !accessKeyId || !secretAccessKey) {
      throw new Error("Image storage is not configured")
    }

    const client = new S3Client({
      region,
      endpoint: process.env.POST_IMAGE_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.POST_IMAGE_ENDPOINT),
      credentials: { accessKeyId, secretAccessKey },
    })
    const key = `portfolios/${randomUUID()}.${extensions[contentType]}`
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
