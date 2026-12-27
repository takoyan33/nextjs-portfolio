import { redirect } from "next/navigation"

import HistoryItem from "./HistoryItem"

import { Breadcrumb, LowerTitle } from "@/components/ui"
import { validateToken } from "@/hooks/fetch"
import type { History } from "@/types"
import { PATH } from "@/utils/path"

export const dynamic = "force-dynamic"

const Admin = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/histories`, {
    next: { revalidate: 3600 },
  })
  const json = await response.json()
  const histories = Array.isArray(json?.data) ? json.data : []

  const token = await validateToken()
  if (!token.ok) {
    redirect("/api/auth/logout")
  }
  return (
    <main className="u-padding">
      <div className="max_width">
        <Breadcrumb
          items={[
            { name: "管理画面", link: PATH.DASHBOARD },
            { name: "職歴", link: PATH.EDIT_PORTFOLIO },
          ]}
        />
      </div>

      <LowerTitle title="職歴" enTitle="dashboard" />
      <div className="max_width">
        <table className="portfolioTable">
          <thead>
            <tr>
              <th>ID</th>
              <th>タイトル</th>
              <th>日付</th>
              <th>内容</th>
              <th>編集</th>
            </tr>
          </thead>
          <tbody>
            {histories.map((history: History) => (
              <HistoryItem key={history.id} history={history} />
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default Admin
