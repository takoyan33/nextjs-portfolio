import parse from "html-react-parser"
import Image from "next/image"
import React from "react"

import { TransitionLink } from "@/components/ui"
import styles from "@/components/ui/css/home-portfolio-slide-item.module.scss"
import { formatDate } from "@/hooks/date"

interface PortfolioItemProps {
  portfolio_id: number
  portfolio_name: string
  portfolio_date: string
  portfolio_tag: string[]
  portfolio_topImg: string
}

const PortfolioTags: React.FC<{ tags: string[] }> = ({ tags }) => (
  <ul className={styles.SlideItem__container}>
    {tags.map((tag) => (
      <li className={styles.SlideItem__tag} key={tag}>
        #{tag}
      </li>
    ))}
  </ul>
)

/**
 * トップページのスライドショー要素
 */
const HomePortfolioSlideItem: React.FC<PortfolioItemProps> = ({
  portfolio_id,
  portfolio_name,
  portfolio_date,
  portfolio_tag,
  portfolio_topImg,
}) => (
  <div className={styles.SlideItem}>
    <TransitionLink href={`portfolios/${portfolio_id}`}>
      <div className={styles.SlideItem__img}>
        <Image
          src={portfolio_topImg}
          alt={`${portfolio_name}のサムネイル画像`}
          fill
          sizes="(max-width: 500px) 252px, (max-width: 1024px) 192px, 250px"
          quality={60}
          className={styles.SlideItem__img_item}
        />
      </div>
      <div className={styles.SlideItem__content}>
        <p className={styles.SlideItem__date}>{formatDate(portfolio_date)}</p>
        <h3 className={styles.SlideItem__title}>{parse(portfolio_name)}</h3>
        <PortfolioTags tags={portfolio_tag} />
      </div>
    </TransitionLink>
  </div>
)

export default HomePortfolioSlideItem
