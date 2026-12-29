import "server-only"

import { revalidatePath, updateTag } from "next/cache"
import { cookies } from "next/headers"

import { apiCacheTags, apiErrorStatus, isApiErrorPayload, type ApiResource } from "./api-cache"

/**
 * 管理画面の書き込み（Server Action）からバックエンドAPIを呼ぶための共通処理。
 *
 * バックエンドは create/update に JWT 認証を必須化するため、
 * ログイン時に Cookie（auth_token）へ保存した JWT を
 * Authorization: Bearer ヘッダーで転送する。
 */

export const getAuthToken = async (): Promise<string | undefined> => {
  const cookieStore = await cookies()
  return cookieStore.get("auth_token")?.value
}

export type AdminApiResult = {
  ok: boolean
  /** HTTP ステータス（ネットワークエラー時は 503、トークンなしは 401） */
  status: number
  data?: unknown
}

/**
 * 認証付きでバックエンドへ PUT する。
 * 成功判定は HTTP ステータスに加え、本文の status（ERROR / "Not updated"）も見る。
 * バックエンドの失敗形式は 422 + { status: "ERROR" } に統一される。
 */
export const putAdminResource = async (
  upstreamPath: string,
  body: Record<string, unknown>,
): Promise<AdminApiResult> => {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, status: 401 }
  }

  let res: Response
  try {
    res = await fetch(`${process.env.BASE_API_URL}${upstreamPath}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    })
  } catch (error) {
    console.error("Admin API request failed:", error)
    return { ok: false, status: 503 }
  }

  const data: unknown = await res.json().catch(() => undefined)

  if (!res.ok || isApiErrorPayload(data)) {
    return { ok: false, status: res.ok ? apiErrorStatus(data) : res.status, data }
  }
  return { ok: true, status: res.status, data }
}

/**
 * 更新成功後に BFF / ページのキャッシュを即時失効させる。
 * Server Action 内では updateTag（read-your-own-writes）を使い、
 * 編集直後の管理画面・公開ページに反映が見えるようにする。
 */
export const revalidateResource = (
  resource: ApiResource,
  id: number | string,
  paths: string[],
): void => {
  for (const tag of apiCacheTags(resource, id)) {
    updateTag(tag)
  }
  for (const path of paths) {
    revalidatePath(path)
  }
}
