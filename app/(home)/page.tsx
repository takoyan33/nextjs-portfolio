import {
  HomeBlog,
  HomePortfolioSlide,
  HomeSkills,
  HomeWaveBgBottom,
  HomeWaveBgTop,
} from "@/app/(home)/_containers/"
import { HomeAboutSection, HomeFvSection } from "@/app/(home)/sections"
import { TopBackButton } from "@/components/ui"
import { LinkButton } from "@/components/ui/button/common-button"
import { CareerHistoryTimeline } from "@/components/ui/rsc"
import ScrollComponent from "@/hooks/use-fadeIn"
import { PATH } from "@/utils/path"

export const dynamic = "force-static"
export const revalidate = 3600

export default function Home() {
  return (
    <div>
      <main aria-label="本文">
        <HomeFvSection />
        <HomeAboutSection />
        {/*  ここからポートフォリオ*/}
        <HomeWaveBgTop />
        <section className="portfolio">
          <div className="max_width">
            <ScrollComponent>
              <h2 className="main__title" data-ja="ポートフォリオ">
                Portfolio
              </h2>
            </ScrollComponent>
            <ScrollComponent>
              <HomePortfolioSlide />
              <LinkButton
                text="ポートフォリオをさらに見る"
                link={PATH.PORTFOLIO}
                gtmEventCategory="home_portfolio"
                gtmEventAction="click_more_portfolio"
                gtmEventLabel="ホーム_ポートフォリオ_もっと見る"
              />
            </ScrollComponent>
          </div>
        </section>
        <HomeWaveBgBottom />
        {/*ここから学歴*/}
        <section className="max_width">
          <ScrollComponent>
            <h2 className="main__title" data-ja="過去の経歴">
              History
            </h2>
          </ScrollComponent>
          <div>
            <ScrollComponent>
              <CareerHistoryTimeline />
            </ScrollComponent>
          </div>
          <LinkButton
            text="経歴をさらに見る"
            link={PATH.ABOUT}
            gtmEventCategory="home_history"
            gtmEventAction="click_more_history"
            gtmEventLabel="ホーム_経歴_もっと見る"
          />
        </section>
        <HomeWaveBgTop />
        {/* ここからSKill*/}
        <section className="skill">
          <div className="max_width">
            <ScrollComponent>
              <h2 className="main__title" data-ja="スキルセット">
                Skill
              </h2>
            </ScrollComponent>
            <HomeSkills />
          </div>
        </section>
        <HomeWaveBgBottom />
        {/* ここからBlog */}
        <section className="news max_width">
          <ScrollComponent>
            <h2 className="main__title" data-ja="ブログ">
              Blog
            </h2>
          </ScrollComponent>
          <ScrollComponent>
            <HomeBlog />
            <LinkButton
              text="ブログをさらに見る"
              link={PATH.BLOG}
              gtmEventCategory="home_blog"
              gtmEventAction="click_more_blog"
              gtmEventLabel="ホーム_ブログ_もっと見る"
            />
          </ScrollComponent>
        </section>
        <HomeWaveBgTop />
        {/* ここからcontact*/}
        <section className="contact">
          <div className="max_width">
            <ScrollComponent>
              <h2 className="main__title-white" data-ja="お問い合わせ">
                Contact
              </h2>
            </ScrollComponent>
            <ScrollComponent>
              <div className="contact__box">
                <h3 className="contact__box-title">CONTACT</h3>
                <p className="contact__box-text">お問い合わせ</p>
                <LinkButton
                  text="お問い合わせフォームへ"
                  link={PATH.CONTACT}
                  gtmEventCategory="home_contact"
                  gtmEventAction="click_more_contact"
                  gtmEventLabel="ホーム_お問い合わせ_もっと見る"
                />
              </div>
            </ScrollComponent>
          </div>
        </section>
      </main>
      <TopBackButton />
    </div>
  )
}
