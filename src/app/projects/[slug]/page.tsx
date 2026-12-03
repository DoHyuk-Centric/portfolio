import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio/portfolio-header";
import { PROJECT_DETAILS, findProjectDetail, type ProjectDetail } from "@/data/project-details";
import { readProjectDiagram } from "@/lib/project-diagram";

import { DetailHero } from "./_components/detail-hero";
import { DetailNext } from "./_components/detail-next";
import { DetailFeatureGroups, DetailHeading, DetailLead } from "./_components/detail-role";
import { DetailStories, DetailTroubles } from "./_components/detail-stories";

type PageParams = { params: Promise<{ slug: string }> };

const SECTION = "mx-auto max-w-[1240px] px-4 pt-24 tb:px-7 tb:pt-32 dt:px-10 dt:pt-40";

// ==================== 준비: 정적으로 만들 프로젝트 목록과 페이지 제목 ====================
export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECT_DETAILS.map((detail) => ({ slug: detail.slug }));
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const detail = findProjectDetail((await params).slug);
  if (!detail) return {};
  return { title: `${detail.hero.title} · DoHyuk's Portfolio`, description: detail.hero.tagline };
}

// ==================== 섹션: My Role / Features → Architecture → Troubleshooting ====================
function RoleSection({ detail }: { detail: ProjectDetail }) {
  return (
    <section className={SECTION}>
      <DetailHeading title={detail.team ? "My Role" : "Features"} />
      <div className="mt-10 flex flex-col gap-3.5 dt:gap-5">
        {detail.leads.length > 0 && <DetailLead title={detail.leadTitle} items={detail.leads} />}
        {detail.groupsTitle && <p className="mx-0 mt-5 mb-0 font-jua text-[40px] leading-none">{detail.groupsTitle}</p>}
        <DetailFeatureGroups groups={detail.groups} />
      </div>
      <div className="mt-14">
        <DetailStories
          heading={detail.team ? "Features · AI 활용과 핵심 구조" : "AI 활용과 핵심 구조"}
          items={detail.stories}
        />
      </div>
    </section>
  );
}

// 다이어그램은 인계서 마크업을 그대로 넣는다 (폭 1160px 고정, 좁으면 카드 안에서 가로 스크롤)
function DiagramCard({ title, html }: { title: string; html: string }) {
  return (
    <div className="rounded-[32px] bg-white p-5 tb:p-7 dt:p-8">
      <p className="m-0 text-[15px] font-bold">{title}</p>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

async function ArchitectureSection({ detail }: { detail: ProjectDetail }) {
  const [arch, flow] = await Promise.all([
    readProjectDiagram(detail.slug, "arch"),
    readProjectDiagram(detail.slug, "flow"),
  ]);
  return (
    <section className={SECTION}>
      <DetailHeading title="Architecture" sub={detail.architecture.sub} />
      <div className="mt-8 flex flex-col gap-3.5 dt:gap-5">
        <DiagramCard title="전체 아키텍처" html={arch} />
        <DiagramCard title={detail.architecture.flowTitle} html={flow} />
      </div>
    </section>
  );
}

function TroubleSection({ detail }: { detail: ProjectDetail }) {
  return (
    <section className={SECTION}>
      <DetailHeading title="Troubleshooting" sub="트러블슈팅 · 문제 → 원인 → 해결 → 결과" />
      <div className="mt-8">
        <DetailTroubles items={detail.troubles} />
      </div>
    </section>
  );
}

// ==================== 프로젝트 상세 페이지 ====================
export default async function ProjectDetailPage({ params }: PageParams) {
  const detail = findProjectDetail((await params).slug);
  if (!detail) notFound();

  return (
    <div id="top" className="bg-paper font-suit text-ink [overflow-x:clip]">
      <PortfolioHeader />
      <main>
        <DetailHero hero={detail.hero} />
        <RoleSection detail={detail} />
        <ArchitectureSection detail={detail} />
        <TroubleSection detail={detail} />
        <section className={`${SECTION} pb-24 tb:pb-32 dt:pb-40`}>
          <DetailNext label={detail.next.label} href={`/projects/${detail.next.slug}`} logo={detail.next.logo} />
        </section>
      </main>
      <PortfolioFooter />
    </div>
  );
}
