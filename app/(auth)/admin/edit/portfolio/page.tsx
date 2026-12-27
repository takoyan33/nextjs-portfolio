import { redirect } from "next/navigation"

import PortfolioItem from "./PortfolioItem"

import { Breadcrumb, LowerTitle } from "@/components/ui"
import { fetchPortfolios, validateToken } from "@/hooks/fetch"
import type { PortfolioType } from "@/types"
import { logger } from "@/utils/logger"
import { PATH } from "@/utils/path"

export const dynamic = "force-dynamic"

const Admin = async () => {
  const data = await fetchPortfolios()
  logger.info(
    { length: data?.data?.length, data: data?.data?.[0], status: data?.status },
    "/admin/edit/portfolio",
  )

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
            { name: "ポートフォリオ", link: PATH.EDIT_PORTFOLIO },
          ]}
        />
      </div>

      <LowerTitle title="ポートフォリオ" enTitle="dashboard" />
      <div className="max_width">
        <table className="portfolioTable">
          <thead>
            <tr>
              <th>ID</th>
              <th>名前</th>
              <th>日付</th>
              <th>タグ</th>
              <th>画像</th>
              <th>アクション</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((portfolio: PortfolioType) => (
              <PortfolioItem key={portfolio.id} portfolio={portfolio} />
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default Admin
