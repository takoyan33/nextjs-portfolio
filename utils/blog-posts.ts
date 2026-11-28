import "server-only"

export type BlogPost = {
  id: number
  slug: string
  title: string
  summary: string | null
  body_markdown?: string
  cover_image_url: string | null
  status: "draft" | "published"
  published_at: string | null
  created_at: string
  updated_at: string
}

const baseUrl = () => {
  if (!process.env.BASE_API_URL) throw new Error("BASE_API_URL is not configured")
  return `${process.env.BASE_API_URL.replace(/\/$/, "")}/api/v1`
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  try {
    const response = await fetch(`${baseUrl()}/posts`, { cache: "no-store" })
    if (!response.ok) throw new Error(`Posts API: ${response.status}`)
    return ((await response.json()) as { data: BlogPost[] }).data
  } catch (error) {
    console.error("Failed to fetch published posts", error)
    return []
  }
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  const response = await fetch(`${baseUrl()}/posts/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Posts API: ${response.status}`)
  return ((await response.json()) as { data: BlogPost }).data
}

export async function getAdminPosts(token: string): Promise<BlogPost[]> {
  const response = await fetch(`${baseUrl()}/admin/posts`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  if (!response.ok) throw new Error(`Admin posts API: ${response.status}`)
  return ((await response.json()) as { data: BlogPost[] }).data
}

export async function getAdminPost(token: string, id: string): Promise<BlogPost | null> {
  const response = await fetch(`${baseUrl()}/admin/posts/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Admin posts API: ${response.status}`)
  return ((await response.json()) as { data: BlogPost }).data
}

export async function saveAdminPost(token: string, post: Partial<BlogPost>, id?: number) {
  const response = await fetch(`${baseUrl()}/admin/posts${id ? `/${id}` : ""}`, {
    method: id ? "PATCH" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ post }),
    cache: "no-store",
  })
  const result = (await response.json()) as { data?: BlogPost; message?: string[] }
  if (!response.ok || !result.data)
    throw new Error(result.message?.join(", ") ?? "保存に失敗しました")
  return result.data
}
