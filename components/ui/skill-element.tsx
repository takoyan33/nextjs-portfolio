import { ChevronUp } from "lucide-react"
import Image from "next/image"

import { getSkillExperienceLabels } from "@/utils/skill-experience"

interface SkillProps {
  name: string
  rank: string
  tag?: string
  icon: string
  about: string
}

/**
 * スキルの要素
 * @param name スキル名
 * @param rank スキルランク
 * @param tag スキル経験年数
 * @param icon スキルアイコン
 * @param about スキルの説明
 */
export const SkillElement = ({ name, rank, icon, about, tag }: SkillProps) => {
  const experienceLabels = getSkillExperienceLabels(name)
  return (
    <details className="skill__element-wrapper">
      <summary className="skill__element">
        <div className="skill__svg">
          <Image
            src={icon}
            alt={`${name}のアイコン`}
            fill
            className="skill__svg"
            sizes="(max-width: 1024px) 50px, 60px"
          />
        </div>
        <div className="skill__content">
          <p className="skill__text">{name}</p>
          <p className="skill__text">{rank}</p>
        </div>
        <span className="skill__toggle-icon">
          <ChevronUp />
        </span>
      </summary>
      <div className="skill__accordion">
        <div className="skill__accordion-inner">
          <p className="skill__about">{tag}</p>
          {experienceLabels.length > 0 && (
            <p className="skill__experience">
              {experienceLabels.map((label) => (
                <span
                  key={label}
                  className={`skill__experience-label${
                    label === "実務経験有" ? " skill__experience-label--work" : ""
                  }`}
                >
                  {label}
                </span>
              ))}
            </p>
          )}
          <p className="skill__about">{about}</p>
        </div>
      </div>
    </details>
  )
}
