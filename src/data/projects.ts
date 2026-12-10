// Projects 섹션 데이터: AI가 끼어든 정도로 나눈 카테고리와 프로젝트 목록

import { TOOLS } from "./tools";

export type RoleOwner = "me" | "both" | "ai";

export type ProjectKey = "kanto" | "frontie" | "mbp" | "blog" | "blog2" | "recibi" | "max";

export type ProjectSummary = {
  name: string;
  desc: string;
  href: string;
  icon: { src: string; bg: string; pad: number; pixel?: boolean };
  /** Claude Code · Codex 누적 토큰 (기록이 없으면 null) */
  tokens: number | null;
  badge?: string;
  /** 폴라로이드에 보일 화면. 없으면 mark 글자를 tileBg 위에 그린다 */
  img?: string;
  mark?: string;
  tileBg?: string;
};

export type ProjectCategory = {
  key: string;
  name: string;
  /** AI 활용도 1~3 */
  level: number;
  /** 이 카테고리를 고르면 캐릭터가 하는 말 */
  say: string;
  /** 기획 · 설계 · 구현 · 테스트 · 검토 단계를 누가 했는지 */
  roles: RoleOwner[];
  projects: ProjectKey[];
};

const asset = (file: string) => `/portfolio/projects/${file}`;

export const PROJECTS: Record<ProjectKey, ProjectSummary> = {
  kanto: {
    name: "Kanto",
    desc: "필리핀 거주 한인을 위한 커뮤니티 플랫폼",
    href: "/projects/kanto",
    icon: { src: asset("kanto-logo.png"), bg: "#FFFFFF", pad: 3 },
    tokens: 101501759,
    badge: "파이널 프로젝트 대상",
    img: asset("kanto-shot.webp"),
  },
  frontie: {
    name: "Frontie",
    desc: "최신 프론트엔드 학습 질문에도 답하는 AI 채팅 서비스",
    href: "/projects/frontie",
    icon: { src: asset("frontie-logo.svg"), bg: "#1A1A1A", pad: 0 },
    tokens: 6333010,
    img: asset("frontie-shot.webp"),
  },
  mbp: {
    name: "markdown-block-preview",
    desc: "변경된 블록만 다시 렌더링하는 마크다운 미리보기 npm 패키지",
    href: "/projects/markdown-block-preview",
    icon: { src: asset("markdown-block-preview-logo.png"), bg: "#C12127", pad: 0 },
    tokens: 675663,
    img: asset("markdown-block-preview-shot.webp"),
  },
  blog: {
    name: "개인 블로그",
    desc: "React·Vue 없이 Vanilla JS로 만든 SPA 기술 블로그 · dohyuk.dev",
    href: "/projects/blog",
    icon: { src: asset("blog-logo.svg"), bg: "#0E1326", pad: 9 },
    tokens: null,
    img: asset("blog-shot.webp"),
  },
  blog2: {
    name: "개인 블로그 v2",
    desc: "프론트엔드·서버·DB를 직접 구현한 Next.js 기술 블로그 · dohyuk.dev",
    href: "/projects/blog-v2",
    icon: { src: asset("blog-v2-logo.webp"), bg: "#FFFFFF", pad: 8, pixel: true },
    tokens: null,
    img: asset("blog-v2-shot.webp"),
  },
  recibi: {
    name: "레시비",
    desc: "유튜브 레시피 링크로 실제 장보기 가격 기준 재료비를 계산하는 서비스",
    href: "/projects/recibi",
    icon: { src: asset("recibi-logo.png"), bg: "#FFFFFF", pad: 7 },
    tokens: 12912832,
    badge: "AI 바이브톤 최우수상",
    img: asset("recibi-shot.webp"),
  },
  max: {
    name: "MAX Portal",
    desc: "IT Lab AX 교육 운영 업무관리 포털",
    href: "/projects/max-portal",
    icon: { src: asset("max-portal-logo.png"), bg: "#FFF4E4", pad: 2 },
    tokens: 4222096540,
    badge: "인턴",
    mark: "MAX Portal",
    tileBg: "linear-gradient(135deg, #0D74CE 0%, #5EB1EF 100%)",
  },
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  {
    key: "hand",
    name: "Hand-made",
    level: 1,
    say: "저는 질문에만 답했어요!",
    roles: ["me", "me", "me", "me", "me"],
    projects: ["blog", "mbp"],
  },
  {
    key: "pair",
    name: "Pair Coding",
    level: 2,
    say: "함수 하나, 기능 하나 단위로 같이 짰어요!",
    roles: ["me", "me", "both", "both", "me"],
    projects: ["blog2", "frontie"],
  },
  {
    key: "agent",
    name: "AI-Native",
    level: 3,
    say: "페이지 하나, 도메인 하나 단위로 맡겨주셨어요!",
    roles: ["both", "both", "ai", "both", "both"],
    projects: ["kanto", "recibi", "max"],
  },
];

// ==================== 계산: 토큰 수 표기와 막대 길이 ====================
/** 토큰 수를 억 · 만 단위로 */
export function tokenText(tokens: number | null) {
  if (tokens == null) return "기록X";
  if (tokens >= 1e8) return `${(tokens / 1e8).toFixed(1)}억`;
  return `${Math.round(tokens / 1e4).toLocaleString("ko-KR")}만`;
}

const MAX_TOKENS = Math.max(...Object.values(PROJECTS).map((project) => project.tokens ?? 0));

/** 막대 길이(%): 로그 눈금 (10만 = 0%, 가장 많은 프로젝트 = 100%) */
export function tokenWidth(tokens: number | null) {
  if (tokens == null) return 0;
  const low = Math.log10(1e5);
  const ratio = (Math.log10(Math.max(tokens, 1e5)) - low) / (Math.log10(MAX_TOKENS) - low);
  return Math.max(4, Math.min(100, ratio * 100));
}

// ==================== 조회: 로고 파일 경로로 목록 아이콘의 바탕색 · 여백 찾기 ====================
/** 흰색 로고처럼 바탕이 있어야 보이는 로고를 상세 페이지에서도 목록과 같은 타일로 그리기 위해 쓴다 */
export function findLogoTile(src: string) {
  const icons = [...Object.values(PROJECTS), ...TOOLS].map((item) => item.icon);
  return icons.find((icon) => icon.src === src);
}
