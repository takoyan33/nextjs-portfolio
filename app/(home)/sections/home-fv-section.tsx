import { ThreeModelLazy } from "@/components/parts/three-model-lazy"

export const HomeFvSection = () => {
  return (
    <section className="fv">
      <div>
        <h2 className="fv__title slide__in__right">To You Design</h2>
        <h3 className="fv__subtitle slide__in__right">Portfolio</h3>
        <ThreeModelLazy />
      </div>
    </section>
  )
}
