"use client"

import dynamic from "next/dynamic"

// Three.js一式（数百KB級）を初期バンドルから外し、FV表示後に遅延読み込みする。
// プレースホルダは .canvas と同じ寸法にしてレイアウトシフトを防ぐ
const ThreeModel = dynamic(() => import("@/components/parts/three-model"), {
  ssr: false,
  loading: () => <div className="canvas" aria-hidden="true" />,
})

export const ThreeModelLazy = () => <ThreeModel />
