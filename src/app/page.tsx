import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio/portfolio-header";
import { SmoothWheel } from "@/components/portfolio/smooth-wheel";

import { AboutMe } from "./_components/about-me/about-me";
import { Hero } from "./_components/hero";
import { JourneyContact } from "./_components/journey-contact";
import { Projects } from "./_components/projects";
import { SkillLevel } from "./_components/skill-level";

// 메인 페이지: 인트로 → 소개 → 기술 → 프로젝트 → 지나온 길 · 연락하기
export default function Home() {
  return (
    <div className="bg-paper font-suit text-ink [overflow-x:clip]">
      <SmoothWheel />
      <PortfolioHeader onMain />
      <main>
        <Hero />
        <AboutMe />
        <SkillLevel />
        <Projects />
        <JourneyContact />
      </main>
      <PortfolioFooter />
    </div>
  );
}
