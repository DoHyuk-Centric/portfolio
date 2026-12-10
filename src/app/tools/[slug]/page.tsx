import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DetailHero } from "@/app/projects/[slug]/_components/detail-hero";
import { DetailNext } from "@/app/projects/[slug]/_components/detail-next";
import { DetailFeatureGroups, DetailHeading } from "@/app/projects/[slug]/_components/detail-role";
import { PortfolioFooter } from "@/components/portfolio/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio/portfolio-header";
import { SmoothWheel } from "@/components/portfolio/smooth-wheel";
import { TOOLS, findNextTool, findTool, toToolHero, toolHref, type ToolDetail } from "@/data/tools";

type PageParams = { params: Promise<{ slug: string }> };

const SECTION = "mx-auto max-w-[1240px] px-4 pt-24 tb:px-7 tb:pt-32 dt:px-10 dt:pt-40";

// ==================== 준비: 정적으로 만들 도구 목록과 페이지 제목 ====================
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const tool = findTool((await params).slug);
  if (!tool) return {};
  return { title: `${tool.name} · DoHyuk's Portfolio`, description: tool.tagline };
}

// ==================== 섹션: Features → 다음 도구 ====================
function FeaturesSection({ tool }: { tool: ToolDetail }) {
  return (
    <section id="features" className={SECTION}>
      <DetailHeading title="Features" />
      <div className="mt-10">
        <DetailFeatureGroups groups={tool.groups} />
      </div>
    </section>
  );
}

function NextToolSection({ tool }: { tool: ToolDetail }) {
  const next = findNextTool(tool.slug);
  return (
    <section className={`${SECTION} pb-24 tb:pb-32 dt:pb-40`}>
      <DetailNext kicker="Next Tool" label={next.name} href={toolHref(next.slug)} logo={next.icon.src} />
    </section>
  );
}

// ==================== 도구 상세 페이지 ====================
export default async function ToolDetailPage({ params }: PageParams) {
  const tool = findTool((await params).slug);
  if (!tool) notFound();

  return (
    <div id="top" className="bg-paper font-suit text-ink [overflow-x:clip]">
      <SmoothWheel />
      <PortfolioHeader />
      <main>
        <DetailHero hero={toToolHero(tool)} />
        <FeaturesSection tool={tool} />
        <NextToolSection tool={tool} />
      </main>
      <PortfolioFooter />
    </div>
  );
}
