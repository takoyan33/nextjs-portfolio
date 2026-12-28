/**
 * BFF（app/api/*）とサーバー側 fetcher で共有するキャッシュ設定と、
 * バックエンドAPIのエラー形式判定。
 *
 * コンテンツの更新頻度は低いため、BFF の上流 fetch と
 * サーバーコンポーネントからの BFF 呼び出しの両方を 12 時間（43200 秒）キャッシュし、
 * 管理画面での更新時にタグ（updateTag）+ パス（revalidatePath）で即時失効させる。
 */
export const BFF_REVALIDATE_SECONDS = 43200

/** BFF GET 成功レスポンスの Cache-Control（CDN向け。ブラウザは都度再検証） */
export const BFF_CACHE_CONTROL = `public, max-age=0, s-maxage=${BFF_REVALIDATE_SECONDS}, stale-while-revalidate=${BFF_REVALIDATE_SECONDS}`

/** エラーレスポンスはキャッシュさせない */
export const NO_STORE_CACHE_CONTROL = "no-store"

export const API_CACHE_TAGS = {
  histories: "api:histories",
  jobs: "api:jobs",
  licenses: "api:licenses",
  portfolios: "api:portfolios",
  profiles: "api:profiles",
  frontSkills: "api:skills/front",
  backSkills: "api:skills/back",
  infraSkills: "api:skills/infra",
  otherSkills: "api:skills/other",
} as const

export type ApiResource = keyof typeof API_CACHE_TAGS

/** 一覧タグと、id 指定時は詳細タグも返す */
export const apiCacheTags = (resource: ApiResource, id?: number | string): string[] => {
  const tag = API_CACHE_TAGS[resource]
  return id === undefined ? [tag] : [tag, `${tag}:${id}`]
}

const BFF_PATH_TO_RESOURCE: Record<string, ApiResource> = {
  histories: "histories",
  jobs: "jobs",
  licenses: "licenses",
  portfolios: "portfolios",
  profiles: "profiles",
  "skills/front": "frontSkills",
  "skills/back": "backSkills",
  "skills/infra": "infraSkills",
  "skills/other": "otherSkills",
}

/**
 * BFF パス（例: "api/histories", "api/skills/front/3"）からキャッシュタグを導く。
 * 未知のパスでは空配列（タグなし）を返す。
 */
export const tagsForBffPath = (path: string): string[] => {
  const segments = path.replace(/^\/+/, "").split("/").filter(Boolean)
  if (segments[0] !== "api") return []
  const rest = segments.slice(1)

  // skills/<type>[/<id>] 形式
  if (rest[0] === "skills" && rest[1]) {
    const resource = BFF_PATH_TO_RESOURCE[`skills/${rest[1]}`]
    return resource ? apiCacheTags(resource, rest[2]) : []
  }

  const resource = rest[0] ? BFF_PATH_TO_RESOURCE[rest[0]] : undefined
  return resource ? apiCacheTags(resource, rest[1]) : []
}

/**
 * バックエンドのエラー形式かどうかを判定する。
 *
 * 新形式は HTTP 422 + { status: "ERROR", ... }。
 * 移行期間中（フロント先行デプロイ時）は旧形式の
 * HTTP 200 + { status: "SUCCESS", message: "Not updated" } も失敗として扱い、
 * フロントが更新失敗を成功と誤認しないようにする。
 * status を持たないペイロード（ログイン応答など）はエラー扱いしない。
 */
export const isApiErrorPayload = (payload: unknown): boolean => {
  if (!payload || typeof payload !== "object") return false
  const { status, message } = payload as { status?: unknown; message?: unknown }
  if (status === "ERROR") return true
  if (typeof status === "number" && status >= 400) return true
  if (message === "Not updated") return true
  return false
}

/** エラーペイロードから HTTP ステータスとして使う値を取り出す */
export const apiErrorStatus = (payload: unknown, fallback = 422): number => {
  if (payload && typeof payload === "object") {
    const { status } = payload as { status?: unknown }
    if (typeof status === "number" && status >= 400) return status
  }
  return fallback
}
