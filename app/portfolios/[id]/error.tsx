"use client"

import { AlertCircle, Home, RefreshCw } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

export default function PortfolioError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Portfolio page failed to load", error)
  }, [error])

  return (
    <main className="error-container max_width">
      <div className="error-card">
        <div className="error-icon-wrapper">
          <AlertCircle className="error-icon" size={48} />
        </div>
        <h2 className="error-title">ポートフォリオを一時的に読み込めません</h2>
        <p className="error-description">
          バックエンドの起動中、または一時的な通信障害の可能性があります。
          <br />
          少し待ってから、もう一度お試しください。
        </p>
        <div className="error-actions">
          <button type="button" className="error-button" onClick={() => reset()}>
            <RefreshCw size={16} />
            <span>再読み込み</span>
          </button>
          <Link href="/" className="error-button error-home-link">
            <Home size={16} />
            <span>トップに戻る</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
