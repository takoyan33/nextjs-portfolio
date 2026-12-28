"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"
import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"
import "swiper/css/scrollbar"
import { A11y, Controller, Navigation, Pagination, Scrollbar } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"

import HomePortfolioSlideItem from "@/app/(home)/_containers/home-portfolio-slide/home-portfolio-slide-item"
import type { PortfolioType } from "@/types"

type Props = {
  portfolios: PortfolioType[]
}

export const HomePortfolioSlideClient = ({ portfolios }: Props) => {
  const BREAK_POINT = {
    0: { slidesPerView: 1.25, spaceBetween: 24 },
    501: { slidesPerView: 1.5, spaceBetween: 20 },
    768: { slidesPerView: 3.5, spaceBetween: 30 },
  }

  const [isBeginning, setIsBeginning] = useState(true)
  const [isEnd, setIsEnd] = useState(false)

  const renderItem = (portfolio: PortfolioType) => (
    <HomePortfolioSlideItem
      portfolio_id={portfolio.id}
      portfolio_name={portfolio.name}
      portfolio_date={portfolio.date}
      portfolio_tag={portfolio.tag}
      portfolio_topImg={portfolio.topImg}
    />
  )

  // PCのslidesPerView（3.5）以下の件数ではSwiperの幅計算でカードが
  // 細く切れて表示されるため、スライドではなく中央寄せで並べる
  if (portfolios.length <= 3) {
    return (
      <div className="portfolio-content-static">
        {portfolios.map((portfolio) => (
          <div className="portfolio-content-static__item" key={portfolio.id + portfolio.name}>
            {renderItem(portfolio)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="portfolio-content">
      <div className="prev-button">{!isBeginning && <ChevronLeft />}</div>

      <Swiper
        modules={[Navigation, Pagination, Scrollbar, A11y, Controller]}
        className="flx swiper"
        spaceBetween={30}
        slidesPerView={3.5}
        centerInsufficientSlides={true}
        onSwiper={(swiper) => {
          setIsBeginning(swiper.isBeginning)
          setIsEnd(swiper.isEnd)
        }}
        onSlideChange={(swiper) => {
          setIsBeginning(swiper.isBeginning)
          setIsEnd(swiper.isEnd)
        }}
        breakpoints={BREAK_POINT}
        navigation={{
          nextEl: ".next-button",
          prevEl: ".prev-button",
        }}
      >
        {portfolios.map((portfolio) => (
          <SwiperSlide key={portfolio.id + portfolio.name}>{renderItem(portfolio)}</SwiperSlide>
        ))}
      </Swiper>

      <div className="next-button">{!isEnd && <ChevronRight />}</div>
    </div>
  )
}
