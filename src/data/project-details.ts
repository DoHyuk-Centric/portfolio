import blogV2 from "./project-details/blog-v2.json";
import blog from "./project-details/blog.json";
import frontie from "./project-details/frontie.json";
import kanto from "./project-details/kanto.json";
import markdownBlockPreview from "./project-details/markdown-block-preview.json";
import maxPortal from "./project-details/max-portal.json";
import recibi from "./project-details/recibi.json";

// 프로젝트 상세 페이지 데이터 (디자인 인계서의 data/*.json을 그대로 읽는다)

export type DetailLink = { label: string; href: string; primary?: boolean };
export type DetailStat = { value: string; label: string };

export type DetailHeroData = {
  logo: string;
  role: string;
  /** AI 활용 단계: 1 Hand-made · 2 Pair Coding · 3 AI-Native */
  ai: number;
  award: string;
  period: string;
  title: string;
  tagline: string;
  links: DetailLink[];
  notice: string;
  shot: string;
  shotAlt: string;
  stats: DetailStat[];
  problem: string;
  problemSub: string;
};

export type DetailLeadItem = { title: string; items: string[] };
export type DetailGroup = { title: string; where: string; items: string[] };
export type DetailStory = {
  title: string;
  lead: string;
  results: { v: string; k: string }[];
  /** [누가('나' | 'AI'), 단계, 설명] */
  ai: string[][];
  file: string;
  code: string;
};
export type DetailTrouble = {
  title: string;
  /** [태그('문제' | '원인' | '해결' | '결과'), 내용] */
  steps: string[][];
  metricLabel: string;
  metric: string;
  metricNote: string;
};

export type ProjectDetail = {
  slug: string;
  team: boolean;
  leadTitle: string;
  groupsTitle: string;
  hero: DetailHeroData;
  leads: DetailLeadItem[];
  groups: DetailGroup[];
  stories: DetailStory[];
  troubles: DetailTrouble[];
  architecture: { sub: string; flowTitle: string };
  next: { label: string; slug: string; logo: string };
};

// ==================== 변환: 인계서 JSON을 화면이 쓰는 모양으로 ====================
type RawDetail = typeof kanto | typeof recibi | typeof frontie;

// 인계서의 상대 경로(../assets/x)를 public 폴더 경로로 바꾼다
function assetPath(path: string | null | undefined) {
  if (!path) return "";
  return `/portfolio/projects/${path.split("/").pop()}`;
}

function toDetail(source: unknown): ProjectDetail {
  const raw = source as RawDetail;
  return {
    slug: raw.slug,
    team: raw.team,
    leadTitle: raw.leadTitle ?? "",
    groupsTitle: raw.groupsTitle ?? "",
    hero: {
      ...raw.hero,
      logo: assetPath(raw.hero.logo),
      shot: assetPath(raw.hero.shot),
      role: raw.hero.role ?? "",
      award: raw.hero.award ?? "",
      notice: raw.hero.notice ?? "",
      shotAlt: raw.hero.shotAlt ?? "",
      links: raw.hero.links ?? [],
      stats: raw.hero.stats ?? [],
      problem: raw.hero.problem ?? "",
      problemSub: raw.hero.problemSub ?? "",
    },
    leads: raw.leads ?? [],
    groups: raw.groups ?? [],
    stories: raw.stories ?? [],
    troubles: raw.troubles ?? [],
    architecture: {
      sub: raw.architecture.sub ?? "",
      flowTitle: raw.architecture.flowTitle || "화면 흐름도",
    },
    next: { label: raw.next.label, slug: raw.next.slug, logo: assetPath(raw.next.logo) },
  };
}

// 상세 페이지 순서: 다음 프로젝트 링크가 이 순서로 한 바퀴 돈다
export const PROJECT_DETAILS: ProjectDetail[] = [
  kanto,
  frontie,
  markdownBlockPreview,
  blog,
  blogV2,
  recibi,
  maxPortal,
].map(toDetail);

export function findProjectDetail(slug: string) {
  return PROJECT_DETAILS.find((detail) => detail.slug === slug);
}
