/**
 * スキルごとの実務経験・個人開発経験の有無
 *
 * Neon側のスキルデータには区分フィールドがないため、
 * スキル名をキーにここで管理する。
 * 区分を変更したい場合はこの表を修正する。
 */
export interface SkillExperience {
  /** 実務経験があるか */
  work: boolean
  /** 個人開発経験があるか */
  personal: boolean
}

const BOTH: SkillExperience = { work: true, personal: true }
const WORK_ONLY: SkillExperience = { work: true, personal: false }
const PERSONAL_ONLY: SkillExperience = { work: false, personal: true }

export const SKILL_EXPERIENCE: Record<string, SkillExperience> = {
  // Frontend
  Void: PERSONAL_ONLY,
  HTML: BOTH,
  "CSS(SCSS)": BOTH,
  JavaScript: BOTH,
  TypeScript: BOTH,
  "React/Next.js": BOTH,
  "Vue.js/Nuxt.js": WORK_ONLY,
  WordPress: WORK_ONLY,
  // Backend
  Firebase: PERSONAL_ONLY,
  Ruby: PERSONAL_ONLY,
  PHP: PERSONAL_ONLY,
  Hono: PERSONAL_ONLY,
  Prisma: PERSONAL_ONLY,
  Neon: PERSONAL_ONLY,
  // Infra
  AWS: PERSONAL_ONLY,
  Vercel: PERSONAL_ONLY,
  Render: PERSONAL_ONLY,
  Cloudflare: PERSONAL_ONLY,
  // Other
  Atlassian: WORK_ONLY,
  Codex: PERSONAL_ONLY,
  Figma: BOTH,
  GitHub: BOTH,
  Adobe: WORK_ONLY,
  Bitbucket: WORK_ONLY,
  Docker: BOTH,
  "Claude Code": WORK_ONLY,
  Cursor: PERSONAL_ONLY,
}

/**
 * スキル名から「実務経験有」「個人開発経験有」の表示ラベル一覧を返す。
 * 表にないスキルは空配列を返し、表示しない。
 */
export const getSkillExperienceLabels = (name: string): string[] => {
  const experience = SKILL_EXPERIENCE[name]
  if (!experience) return []
  const labels: string[] = []
  if (experience.work) labels.push("実務経験有")
  if (experience.personal) labels.push("個人開発経験有")
  return labels
}
