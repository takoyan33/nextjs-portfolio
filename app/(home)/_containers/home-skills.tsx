import { SkillElement } from "@/components/ui/skill-element"
import {
  fetchBackSkills,
  fetchFrontSkills,
  fetchInfraSkills,
  fetchOtherSkills,
} from "@/hooks/fetch"
import ScrollComponent from "@/hooks/use-fadeIn"
import backSkillsData from "@/public/mock/api/skills/back.json"
import frontSkillsData from "@/public/mock/api/skills/front.json"
import infraSkillsData from "@/public/mock/api/skills/infra.json"
import otherSkillsData from "@/public/mock/api/skills/other.json"
import type { Skill } from "@/types"
import { logger } from "@/utils/logger"

const sortById = (skills: Skill[] | undefined) =>
  skills ? [...skills].sort((a, b) => a.id - b.id) : skills

const fetchSkillData = async () => {
  const [front, back, infra, other] = await Promise.all([
    fetchFrontSkills().catch((error) => {
      logger.warn({ error }, "Frontend skills API is unavailable; using static fallback data")
      return { status: "SUCCESS" as const, data: frontSkillsData }
    }),
    fetchBackSkills().catch((error) => {
      logger.warn({ error }, "Backend skills API is unavailable; using static fallback data")
      return { status: "SUCCESS" as const, data: backSkillsData }
    }),
    fetchInfraSkills().catch((error) => {
      logger.warn({ error }, "Infrastructure skills API is unavailable; using static fallback data")
      return { status: "SUCCESS" as const, data: infraSkillsData }
    }),
    fetchOtherSkills().catch((error) => {
      logger.warn({ error }, "Other skills API is unavailable; using static fallback data")
      return { status: "SUCCESS" as const, data: otherSkillsData }
    }),
  ])

  logger.info(
    {
      front: { length: front?.data?.length, data: front?.data?.[0], status: front?.status },
      back: { length: back?.data?.length, data: back?.data?.[0], status: back?.status },
      infra: { length: infra?.data?.length, data: infra?.data?.[0], status: infra?.status },
      other: { length: other?.data?.length, data: other?.data?.[0], status: other?.status },
    },
    "/home/skills",
  )

  return {
    Frontend: sortById(front.data),
    Backend: sortById(back.data),
    Infra: sortById(infra.data),
    Other: sortById(other.data),
  }
}

export const HomeSkills = async () => {
  const skills = await fetchSkillData()

  return (
    <div>
      {Object.entries(skills).map(([title, skillList]) => (
        <div key={title}>
          <h3 className="skill__title">{title}</h3>
          <ScrollComponent>
            <div className="skill__container">
              {skillList?.map((skill) => (
                <SkillElement key={skill.name + skill.id} {...skill} />
              ))}
            </div>
          </ScrollComponent>
        </div>
      ))}
    </div>
  )
}
