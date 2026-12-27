"use client"

import { OrbitControls, useGLTF } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import { useEffect, useRef, useState } from "react"
import type { Group, MeshStandardMaterial } from "three"
import * as THREE from "three"

/**
 * Three.jsのモデル
 */
const Model = ({
  url,
  scale,
  rotation,
  position,
  color,
}: {
  url: string
  scale: number
  position: number[]
  rotation: number[]
  color: string
}) => {
  // GLTFモデルを読み込む
  const { scene } = useGLTF(url)

  // モデルのグループ参照を作成
  const groupRef = useRef<Group>(null)

  // アニメーションを適用（上下移動＆回転）
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.8
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.07
    }
  })

  // モデルのマテリアルの色を初回のみ変更
  useEffect(() => {
    scene.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        ;(child.material as MeshStandardMaterial).color.set(color)
      }
    })
  }, [scene, color])

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={scale} rotation={rotation} position={position} />
    </group>
  )
}

// Three.js を利用した3Dモデル描画コンポーネント
const ThreeModel = () => {
  // SP（$sp: 500px以下）ではRetinaでも粗く見えないようdprを上げ、PCは描画負荷を抑える
  const [isSp, setIsSp] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  // 画面外では描画ループを止めてバッテリー・CPU消費を抑える
  const [isInView, setIsInView] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 500px)")
    const update = () => setIsSp(mediaQuery.matches)
    update()
    mediaQuery.addEventListener("change", update)
    return () => mediaQuery.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setPrefersReducedMotion(mediaQuery.matches)
    update()
    mediaQuery.addEventListener("change", update)
    return () => mediaQuery.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), {
      threshold: 0,
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="canvas" ref={containerRef}>
      <Canvas
        camera={{ position: [0, 0, 50], fov: 50 }}
        dpr={isSp ? [1, 2] : 0.8}
        frameloop={isInView && !prefersReducedMotion ? "always" : "demand"}
      >
        {/* 環境光 */}
        <ambientLight intensity={1.5} />
        {/* ポイントライト（強めの照明） */}
        <pointLight position={[10, 20, 0]} intensity={21} />
        {/* 3Dモデルの配置 */}
        <Model
          url="/models/scene.gltf"
          scale={8.5}
          position={[0, 0, 0]}
          rotation={[0, 0, Math.PI / 40]}
          color="#4485ff"
        />
        {/* カメラ操作用のオービットコントロール（ズームは無効）。
            SPではタッチ操作がページスクロールを奪うため無効化する */}
        <OrbitControls enableZoom={false} enablePan={false} enabled={!isSp} />
      </Canvas>
    </div>
  )
}

export default ThreeModel
