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
  /** 안내 문구 앞 아이콘: 아쉬운 소식은 sad, 단순 안내는 info */
  noticeIcon: "info" | "sad";
  shot: string;
  shotAlt: string;
  stats: DetailStat[];
  problem: string;
  problemSub: string;
};

export type DetailLeadItem = { title: string; items: string[] };
/** 기능 묶음: 이름 · 사용한 기술 · 구현한 기능 한 줄 */
export type DetailGroup = { title: string; items: string[]; desc: string };
export type DetailStory = {
  title: string;
  lead: string;
  results: { v: string; k: string }[];
  /** [누가('나' | 'AI'), 단계, 설명] */
  ai: string[][];
  file: string;
  code: string;
  /** AI 활용을 돌아보며: 다시 한다면 이렇게 했으면 더 좋았겠다 (없으면 줄을 그리지 않는다) */
  better?: string;
};
/** 트러블슈팅: 원인을 조사해야 드러났던 문제만 둔다 */
export type DetailTrouble = {
  title: string;
  /** [태그('증상' | '조사' | '원인' | '해결' | '결과'), 내용] */
  steps: string[][];
  metricLabel: string;
  metric: string;
  metricNote: string;
};

/** 설계 실수: 처음에 잘못 만들어서 다시 만든 것 (조사가 필요했던 문제는 트러블슈팅으로) */
export type DetailMistake = {
  title: string;
  /** [태그('처음 설계' | '드러난 문제' | '다시 설계' | '결과'), 내용] */
  steps: string[][];
  /** 배운 점 (비어 있으면 카드를 그리지 않는다) */
  lesson: string;
};

/** 한 기능에서 이어진 이야기. 카드 안 탭(설계 실수 → 트러블슈팅 → AI 활용)마다 상황 → 과제 → 행동 → 결과 순서의 줄글로 읽는다 */
export type DetailNote = {
  title: string;
  /** tab: 카드 안 탭 이름, paragraphs: 첫 문단은 한 문장 요약, 나머지는 본문 (**구절**은 굵게, '1. 이름: 설명' 줄은 번호 목록) */
  stages: { tab: string; paragraphs: string[] }[];
  /** 구현한 화면. 있으면 맨 앞에 미리보기 탭이 생긴다 (file: public/portfolio/projects 안의 파일 이름) */
  shot?: { file: string; alt: string };
  /** 기능 구조를 그린 그림. 있으면 미리보기 탭에 화면 대신 그림이 나온다 (src/data/project-diagrams 안의 파일 이름, 확장자 제외) */
  diagram?: string;
  /** 배운 점 (첫 단계 탭 옆 카드) */
  lesson?: string;
  /** 지표 (첫 단계 탭 옆 카드) */
  metric?: { label: string; value: string; note: string };
  /** 이 일을 당시 블로그에 남긴 글. 첫 탭의 본문 끝에 첨부로 보인다 (date: '2026. 2. 3.' 꼴) */
  sources?: { href: string; title: string; date: string }[];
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
  /** 있으면 Notes를 탭으로 나누지 않고, 이 항목들을 한 목록으로 보여 준다 */
  notes: DetailNote[];
  troubles: DetailTrouble[];
  mistakes: DetailMistake[];
  architecture: { sub: string; flowTitle: string };
  next: { label: string; slug: string; logo: string };
};

// ==================== 변환: 인계서 JSON을 화면이 쓰는 모양으로 ====================
type RawDetail = (typeof kanto | typeof recibi | typeof frontie) & { notes?: DetailNote[] };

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
      noticeIcon: (raw.hero as { noticeIcon?: string }).noticeIcon === "info" ? "info" : "sad",
      shotAlt: raw.hero.shotAlt ?? "",
      links: raw.hero.links ?? [],
      stats: raw.hero.stats ?? [],
      problem: raw.hero.problem ?? "",
      problemSub: raw.hero.problemSub ?? "",
    },
    leads: raw.leads ?? [],
    groups: raw.groups ?? [],
    stories: raw.stories ?? [],
    notes: raw.notes ?? [],
    troubles: raw.troubles ?? [],
    mistakes: raw.mistakes ?? [],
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
