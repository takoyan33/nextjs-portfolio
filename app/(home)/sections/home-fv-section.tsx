import styles from "./home-fv-section.module.scss"

import ThreeModel from "@/components/parts/three-model"

/**
 * ファーストビュー（A案: 左テキスト・右3Dモデルの非対称レイアウト）
 * SPではタイトルを1行に収める（改行させない）
 */
export const HomeFvSection = () => {
  return (
    <section className={styles.fv}>
      <div className={styles.text}>
        <p className={`${styles.eyebrow} slide__in__right`}>FRONT-END ENGINEER</p>
        <h2 className={`${styles.title} slide__in__right`}>
          <span>To You</span> <span>Design</span>
        </h2>
        <h3 className={`${styles.subtitle} slide__in__right`}>Portfolio</h3>
        <div className={styles.line} aria-hidden="true" />
        <p className={styles.name}>
          <strong>阿部 舜平</strong>
          <span>React / Next.js / Vue / Nuxt.js</span>
        </p>
      </div>
      <div className={styles.model}>
        <ThreeModel />
      </div>
      <p className={styles.scroll} aria-hidden="true">
        SCROLL
      </p>
    </section>
  )
}
