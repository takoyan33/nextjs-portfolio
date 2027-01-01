"use client"

import { useState } from "react"

import { ediSkill } from "./[id]/actions"

import {
  clearPendingAdminToast,
  setPendingAdminToast,
  showAdminToast,
} from "@/components/admin/admin-toast"
import { Breadcrumb, CommonLabel, LowerTitle } from "@/components/ui"
import { HistoryBackButton } from "@/components/ui/button/history-back-button"
import { Skill } from "@/types"
import { PATH } from "@/utils/path"

type Props = {
  skill: Skill
}

const EditDetail = ({ skill }: Props) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const onSubmit = async (formData: FormData) => {
    setLoading(true)
    setError("")

    setPendingAdminToast("保存しました")
    const result = await ediSkill(formData, skill?.id, skill?.icon)

    if (result?.error) {
      setLoading(false)
      setError(result.error)
      clearPendingAdminToast()
      showAdminToast(result.error, "error")
      return
    }
  }
  return (
    <main className="u-padding">
      <div className="max_width">
        <Breadcrumb
          items={[
            { name: "管理画面", link: PATH.DASHBOARD },
            { name: "スキル", link: PATH.EDIT_PORTFOLIO },
            { name: "スキル修正", link: PATH.ABOUT },
          ]}
        />
      </div>

      <LowerTitle title="スキル修正" enTitle="Edit" />
      <div className="max_width">
        <div className="form form--left">
          <form action={onSubmit} className="mt-8 flex w-full flex-col gap-4 text-left">
            <div className="form-box">
              <CommonLabel text="スキル名" id="skillName" required />
              <input
                type="text"
                name="skillName"
                placeholder="スキル名"
                required
                defaultValue={skill?.name}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="スキルランク" id="skillRank" required />
              <input type="text" name="skillRank" required defaultValue={skill?.rank} />
            </div>
            <div className="form-box">
              <CommonLabel text="スキル概要" id="skillAbout" required />
              <textarea name="skillAbout" required defaultValue={skill?.about} rows={6} />
            </div>
            <div className="form-box">
              <CommonLabel text="スキルタグ" id="skillTag" required />
              <input type="text" name="skillTag" required defaultValue={skill?.tag} />
            </div>
            <div className="form-box">
              <CommonLabel text="経験区分" id="skillExperience" />
              <label>
                <input
                  type="checkbox"
                  name="skillWorkExperience"
                  defaultChecked={skill?.work_experience}
                />
                実務経験有
              </label>
              <label>
                <input
                  type="checkbox"
                  name="skillPersonalExperience"
                  defaultChecked={skill?.personal_experience}
                />
                個人開発経験有
              </label>
            </div>
            <div>
              <HistoryBackButton>キャンセル</HistoryBackButton>
              <button type="submit" disabled={loading} className="flex-1">
                {loading ? "認証中..." : "編集"}
              </button>
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
          </form>
        </div>
      </div>
    </main>
  )
}

export default EditDetail
