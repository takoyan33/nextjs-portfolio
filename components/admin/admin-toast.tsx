"use client"

import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"

type ToastType = "success" | "error"

type Toast = {
  id: number
  message: string
  type: ToastType
}

const EVENT_NAME = "admin-toast"
const PENDING_KEY = "admin-toast-pending"
const DISPLAY_MS = 4000

// 保存成功時は一覧へリダイレクトするため、遷移先で表示できるよう
// sessionStorage に置いてから Server Action を呼ぶ。失敗時は取り消す。
export const setPendingAdminToast = (message: string) => {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ message, type: "success" }))
}

export const clearPendingAdminToast = () => {
  sessionStorage.removeItem(PENDING_KEY)
}

export const showAdminToast = (message: string, type: ToastType = "success") => {
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { message, type } }))
}

export const AdminToast = () => {
  const pathname = usePathname()
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const push = useCallback((message: string, type: ToastType) => {
    const id = nextId.current++
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, DISPLAY_MS)
  }, [])

  useEffect(() => {
    const onEvent = (event: Event) => {
      const { message, type } = (event as CustomEvent<{ message: string; type: ToastType }>).detail
      push(message, type)
    }
    window.addEventListener(EVENT_NAME, onEvent)
    return () => window.removeEventListener(EVENT_NAME, onEvent)
  }, [push])

  // リダイレクト先（パス変更後）に、保存前に置いた成功トーストを表示する
  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_KEY)
    if (!pending) return
    sessionStorage.removeItem(PENDING_KEY)
    try {
      const { message, type } = JSON.parse(pending) as { message: string; type: ToastType }
      push(message, type)
    } catch {
      // 壊れた値は無視する
    }
  }, [pathname, push])

  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: "fixed",
        right: "16px",
        bottom: "16px",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === "error" ? "alert" : "status"}
          style={{
            background: toast.type === "error" ? "#b91c1c" : "#1e40af",
            color: "#fff",
            padding: "12px 16px",
            borderRadius: "6px",
            fontSize: "14px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}
