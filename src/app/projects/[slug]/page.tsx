import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio/portfolio-header";
import { SmoothWheel } from "@/components/portfolio/smooth-wheel";
import { PROJECT_DETAILS, findProjectDetail, type ProjectDetail } from "@/data/project-details";
import { findProjectRetro, type ProjectRetro } from "@/data/project-retros";
import { readNoteDiagram, readProjectDiagram } from "@/lib/project-diagram";

import { DetailHero } from "./_components/detail-hero";
import { DetailNext } from "./_components/detail-next";
import { DetailRetro } from "./_components/detail-retro";
import { DetailFeatureGroups, DetailHeading, DetailLead } from "./_components/detail-role";
import {
  DetailAiStories,
  DetailBuildStories,
  DetailMistakes,
  DetailNotes,
  DetailTroubles,
} from "./_components/detail-stories";
import { DetailTabs, type DetailTab } from "./_components/detail-tabs";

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

// ==================== 섹션: My Role / Features → Architecture → Notes → Retrospective ====================
function RoleSection({ detail }: { detail: ProjectDetail }) {
  return (
    <section id="role" className={SECTION}>
      <DetailHeading title={detail.team ? "My Role" : "Features"} />
      <div className="mt-10 flex flex-col gap-3.5 dt:gap-5">
        {detail.leads.length > 0 && <DetailLead title={detail.leadTitle} items={detail.leads} />}
        {detail.groupsTitle && <p className="mx-0 mt-5 mb-0 font-jua text-[40px] leading-none">{detail.groupsTitle}</p>}
        <DetailFeatureGroups groups={detail.groups} />
      </div>
    </section>
  );
}

// 다이어그램은 인계서 마크업을 그대로 넣는다 (폭 1160px로 그려진 그림을 카드 폭에 맞춰 축소)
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
    <section id="architecture" className={SECTION}>
      <DetailHeading title="Architecture" />
      <div className="mt-8 flex flex-col gap-3.5 dt:gap-5">
        <DiagramCard title="전체 아키텍처" html={arch} />
        <DiagramCard title={detail.architecture.flowTitle} html={flow} />
      </div>
    </section>
  );
}

// 내용이 없는 탭은 빼고, 남은 탭이 없으면 섹션을 그리지 않는다
function toDeepDiveTabs(detail: ProjectDetail): DetailTab[] {
  // AI 활용 탭은 AI와 주고받은 단계가 적힌 기능만 센다
  const aiStories = detail.stories.filter((story) => story.ai.length > 0);
  const tabs: DetailTab[] = [
    {
      id: "troubles",
      label: "트러블슈팅",
      count: detail.troubles.length,
      panel: <DetailTroubles items={detail.troubles} />,
    },
    {
      id: "mistakes",
      label: "설계 실수",
      count: detail.mistakes.length,
      panel: <DetailMistakes items={detail.mistakes} />,
    },
    {
      id: "build",
      label: "기능 구현",
      count: detail.stories.length,
      panel: <DetailBuildStories items={detail.stories} />,
    },
    {
      id: "ai",
      label: "AI 활용",
      count: aiStories.length,
      panel: <DetailAiStories items={aiStories} />,
    },
  ];
  return tabs.filter((tab) => tab.count > 0);
}

// notes가 있는 프로젝트는 탭 없이 그 항목들을 한 목록으로 그린다
async function NotesBody({ detail }: { detail: ProjectDetail }) {
  if (detail.notes.length > 0) return <DetailNotes items={detail.notes} diagrams={await readNoteDiagrams(detail)} />;
  return <DetailTabs tabs={toDeepDiveTabs(detail)} />;
}

// 그림이 붙은 노트의 그림을 빌드 때 읽어 둔다 (파일 이름 → 마크업)
async function readNoteDiagrams(detail: ProjectDetail) {
  const names = detail.notes.flatMap((note) => (note.diagram ? [note.diagram] : []));
  const htmls = await Promise.all(names.map(readNoteDiagram));
  return Object.fromEntries(names.map((name, i) => [name, htmls[i]]));
}

function hasNotes(detail: ProjectDetail) {
  if (detail.notes.length > 0) return true;
  return toDeepDiveTabs(detail).length > 0;
}

function DeepDiveSection({ detail }: { detail: ProjectDetail }) {
  if (!hasNotes(detail)) return null;
  return (
    <section id="deep-dive" className={SECTION}>
      <DetailHeading title="Notes" />
      <div className="mt-8">
        <NotesBody detail={detail} />
      </div>
    </section>
  );
}

// 회고 데이터가 없는 프로젝트는 섹션을 그리지 않는다
function RetroSection({ retro }: { retro?: ProjectRetro }) {
  if (!retro) return null;
  return (
    <section id="retro" className={SECTION}>
      <DetailHeading title="Retrospective" />
      <div className="mt-8">
        <DetailRetro retro={retro} />
      </div>
    </section>
  );
}

// ==================== 프로젝트 상세 페이지 ====================
export default async function ProjectDetailPage({ params }: PageParams) {
  const detail = findProjectDetail((await params).slug);
  if (!detail) notFound();
  const retro = findProjectRetro(detail.slug);

  return (
    <div id="top" className="bg-paper font-suit text-ink [overflow-x:clip]">
      <SmoothWheel />
      <PortfolioHeader />
      <main>
        <DetailHero hero={detail.hero} />
        <RoleSection detail={detail} />
        <ArchitectureSection detail={detail} />
        <DeepDiveSection detail={detail} />
        <RetroSection retro={retro} />
        <section className={`${SECTION} pb-24 tb:pb-32 dt:pb-40`}>
          <DetailNext label={detail.next.label} href={`/projects/${detail.next.slug}`} logo={detail.next.logo} />
        </section>
      </main>
      <PortfolioFooter />
    </div>
  );
}
