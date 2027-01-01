"use client"

import { useRef, useState } from "react"

import { editPortfolio, preparePortfolioImage } from "./actions"

import {
  clearPendingAdminToast,
  setPendingAdminToast,
  showAdminToast,
} from "@/components/admin/admin-toast"
import { PortfolioMarkdownBody } from "@/components/portfolio/markdown-body"
import { Breadcrumb, CommonLabel, LowerTitle } from "@/components/ui"
import { HistoryBackButton } from "@/components/ui/button/history-back-button"
import type { PortfolioType } from "@/types"
import { PATH } from "@/utils/path"

const EditDetail = ({
  portfolio,
  publicImages = [],
}: {
  portfolio: PortfolioType
  publicImages?: string[]
}) => {
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [bodyMarkdown, setBodyMarkdown] = useState(portfolio.body_markdown ?? "")
  const bodyMarkdownRef = useRef<HTMLTextAreaElement>(null)

  // カーソル位置（選択範囲があれば置き換え）に Markdown 画像を挿入する
  const insertImageMarkdown = (url: string, alt: string) => {
    const textarea = bodyMarkdownRef.current
    const markdown = `![${alt}](${url})`
    if (!textarea) {
      setBodyMarkdown((current) => `${current.trimEnd()}\n\n${markdown}\n`)
      return
    }
    const start = textarea.selectionStart ?? bodyMarkdown.length
    const end = textarea.selectionEnd ?? start
    const next = `${bodyMarkdown.slice(0, start)}${markdown}${bodyMarkdown.slice(end)}`
    setBodyMarkdown(next)
    requestAnimationFrame(() => {
      textarea.focus()
      const cursor = start + markdown.length
      textarea.setSelectionRange(cursor, cursor)
    })
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    setError("")
    try {
      const prepared = await preparePortfolioImage(file.type, file.size)
      if ("error" in prepared) throw new Error(prepared.error)
      if (prepared.upload_url) {
        const response = await fetch(prepared.upload_url, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        })
        if (!response.ok) throw new Error("画像のアップロードに失敗しました")
      }
      const alt = file.name.replace(/\.[^.]+$/, "") || "画像"
      insertImageMarkdown(prepared.url, alt)
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "画像のアップロードに失敗しました",
      )
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (formData: FormData) => {
    setLoading(true)
    setError("")

    setPendingAdminToast("保存しました")
    const result = await editPortfolio(
      formData,
      portfolio?.id,
      portfolio?.aboutImg,
      portfolio?.appealImg,
      portfolio?.functionImg,
    )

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
            { name: "ポートフォリオ", link: PATH.EDIT_PORTFOLIO },
            { name: "ポートフォリオ修正", link: PATH.ABOUT },
          ]}
        />
      </div>

      <LowerTitle title="ポートフォリオ修正" enTitle="Edit" />
      <div className="max_width">
        <div className="form form--left">
          <form action={onSubmit} className="mt-8 flex w-full flex-col gap-4 text-left">
            <div className="form-box">
              <CommonLabel text="ポートフォリオ名" id="portfolioName" required />
              <input
                type="text"
                name="portfolioName"
                placeholder="ポートフォリオ名"
                required
                defaultValue={portfolio?.name}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ取得日" id="portfolioDate" required />
              <input type="date" name="portfolioDate" required defaultValue={portfolio?.date} />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオトップ画像" id="portfolioTopImage" />
              <img src={portfolio?.topImg} alt="現在のトップ画像" className="mb-2" />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオフロントURL" id="portfolioFront_url" required />
              <input
                type="url"
                name="portfolioFront_url"
                placeholder="ポートフォリオフロントURL"
                required
                defaultValue={portfolio?.front_url}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオバックURL" id="portfolioBack_url" />
              <input
                type="url"
                name="portfolioBack_url"
                placeholder="ポートフォリオバックURL"
                defaultValue={portfolio?.back_url}
              />
            </div>
            <div className="form-box">
              <CommonLabel
                text="ポートフォリオフロントGitHub"
                id="portfolioFront_github"
                required
              />
              <input
                type="url"
                name="portfolioFront_github"
                placeholder="ポートフォリオフロントGitHub"
                required
                defaultValue={portfolio?.front_github}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオバックGitHub" id="portfolioBack_github" />
              <input
                type="url"
                name="portfolioBack_github"
                placeholder="ポートフォリオバックGitHub"
                defaultValue={portfolio?.back_github}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオカラー" id="portfolioColor" required />
              <input type="text" name="portfolioColor" required defaultValue={portfolio?.color} />
            </div>
            <div className="form-box">
              <CommonLabel text="自由形式本文 (Markdown)" id="body_markdown" />
              <p>入力すると、下の「説明・機能・アピール」の代わりにこの本文が表示されます。</p>
              <textarea
                ref={bodyMarkdownRef}
                id="body_markdown"
                name="body_markdown"
                placeholder={"### タイトル\n\n本文\n\n![画像の説明](https://...)"}
                value={bodyMarkdown}
                onChange={(event) => setBodyMarkdown(event.target.value)}
                rows={20}
              />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void uploadImage(file)
                  event.target.value = ""
                }}
              />
              <p>
                {uploading
                  ? "画像をアップロード中..."
                  : "画像を選ぶと Markdown を本文に挿入します。"}
              </p>
              {publicImages.length > 0 && (
                <select
                  aria-label="登録済み画像から選んで本文に挿入"
                  defaultValue=""
                  onChange={(event) => {
                    const url = event.target.value
                    if (!url) return
                    const alt =
                      url
                        .split("/")
                        .pop()
                        ?.replace(/\.[^.]+$/, "") || "画像"
                    insertImageMarkdown(url, alt)
                    event.target.value = ""
                  }}
                >
                  <option value="">登録済み画像から選んでカーソル位置に挿入</option>
                  {publicImages.map((url) => (
                    <option key={url} value={url}>
                      {url}
                    </option>
                  ))}
                </select>
              )}
              {bodyMarkdown.trim() && (
                <div aria-label="Markdownプレビュー">
                  <PortfolioMarkdownBody body={bodyMarkdown} />
                </div>
              )}
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ説明画像" id="aboutImg" />
              <img src={portfolio?.aboutImg} alt="現在の概要画像" className="mb-2" />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ説明（旧形式）" id="portfolioAbout" />
              <textarea
                name="portfolioAbout"
                placeholder="ポートフォリオ説明"
                defaultValue={portfolio?.about}
                rows={6}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ機能（旧形式）" id="portfolioFunction" />
              <textarea
                name="portfolioFunction"
                placeholder="ポートフォリオ機能"
                defaultValue={portfolio?.function}
                rows={6}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ機能画像" id="portfolioFeaturesImage" />
              <img src={portfolio?.functionImg} alt="現在の機能一覧画像" className="mb-2" />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオアピール（旧形式）" id="portfolioAppeal" />
              <textarea
                name="portfolioAppeal"
                placeholder="ポートフォリオアピール"
                defaultValue={portfolio?.appeal}
                rows={6}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオアピール画像" id="portfolioAppealImage" />
              <img src={portfolio?.appealImg} alt="現在のアピール画像" className="mb-2" />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオフロントスキル" id="portfolioFront_skill" required />
              <input
                type="text"
                name="portfolioFront_skill"
                placeholder="ポートフォリオフロントスキル"
                required
                defaultValue={portfolio?.front_skill}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオバックスキル" id="portfolioBack_skill" />
              <input
                type="text"
                name="portfolioBack_skill"
                placeholder="ポートフォリオバックスキル"
                defaultValue={portfolio?.back_skill}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオインフラスキル" id="portfolioInfra_skill" />
              <input
                type="text"
                name="portfolioInfra_skill"
                placeholder="ポートフォリオインフラスキル"
                defaultValue={portfolio?.infra_skill}
              />
            </div>
            <div className="form-box">
              <CommonLabel text="ポートフォリオ作成所要時間" id="portfolioTime" required />
              <input
                type="text"
                name="portfolioTime"
                placeholder="ポートフォリオ作成所要時間"
                required
                defaultValue={portfolio?.time}
              />
            </div>
            <div>
              <HistoryBackButton>キャンセル</HistoryBackButton>
              <button type="submit" disabled={loading || uploading} className="flex-1">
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
