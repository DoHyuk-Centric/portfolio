// Tools 데이터: 메인 Projects 아래 Tools 카드와 도구 상세 페이지(/tools/이름)가 함께 쓴다

import type { DetailGroup, DetailHeroData, DetailLink } from "./project-details";

export type ToolDetail = {
  slug: string;
  name: string;
  /** 무엇의 도구인지 한 단어로 (카드의 칩 · 상세의 검은 뱃지) */
  kind: string;
  /** 한 줄 소개 (카드에서는 읽어주는 설명으로만, 상세에서는 제목 아래에 쓴다) */
  tagline: string;
  /** 목록 아이콘 타일: 로고 파일 · 바탕색 · 여백 */
  icon: { src: string; bg: string; pad: number; pixel?: boolean };
  /** AI 활용 단계: 1 Hand-made · 2 Pair Coding · 3 AI-Native */
  ai: number;
  period: string;
  links: DetailLink[];
  /** 대표 화면 (없으면 그리지 않는다) */
  shot?: { src: string; alt: string };
  problem: string;
  problemSub: string;
  groups: DetailGroup[];
};

const asset = (file: string) => `/portfolio/projects/${file}`;

// 상세 페이지 순서: 다음 도구 링크가 이 순서로 한 바퀴 돈다
export const TOOLS: ToolDetail[] = [
  {
    slug: "taily",
    name: "Taily",
    kind: "VS Code 확장",
    tagline: "웹 앱이 느려질수록 걸음이 빨라지는 상태 표시줄 강아지",
    icon: { src: asset("taily-logo.png"), bg: "#1B2430", pad: 0, pixel: true },
    ai: 3,
    period: "2026.08",
    links: [],
    // 움직이는 그림: 확장의 걷기 · 달리기 그림을 프레임 속도 구간별 실제 빠르기로 넘긴다
    shot: {
      src: asset("taily-shot.svg"),
      alt: "프레임 속도 구간마다 다른 빠르기로 움직이는 강아지 넷, 55 이상과 40 이상은 걷고 20 이상과 그 아래는 달린다",
    },
    problem: "화면이 버벅이는지는 개발자 도구를 열어 봐야 알 수 있었습니다.",
    problemSub:
      "에디터 아래 상태 표시줄의 강아지가 지금 프레임 속도를 걸음 빠르기로 알려 주게 하고, 같은 자리에서 Lighthouse 점수도 잴 수 있게 했습니다.",
    groups: [
      {
        title: "프레임 속도 측정",
        items: ["Chrome DevTools Protocol", "requestAnimationFrame", "chrome-launcher"],
        desc: "Chrome을 띄워 페이지 안에서 프레임 수를 세고 1초마다 읽어 오기",
      },
      {
        title: "상태 표시줄 강아지",
        items: ["VS Code API", "아이콘 폰트"],
        desc: "프레임 속도 구간에 따라 걷기 · 달리기 그림을 다른 빠르기로 넘기기",
      },
      {
        title: "Lighthouse 실행",
        items: ["Lighthouse", "Webview"],
        desc: "명령 하나로 점수를 재고 보고서를 에디터 안에서 열기",
      },
      {
        title: "모니터링 주소 기억",
        items: ["VS Code 설정"],
        desc: "한 번 입력한 주소를 저장하고, 페이지를 옮기면 옮긴 주소를 따라가기",
      },
      {
        title: "배포 패키징",
        items: ["webpack", "vsix"],
        desc: "Lighthouse를 번들 밖에 두어 설치본에서도 동작하게 묶기",
      },
    ],
  },
  {
    slug: "herdr-tools",
    name: "herdr-tools",
    kind: "Herdr 애드온",
    tagline: "Herdr 데스크톱 앱에 골라서 더하는 작은 도구 모음",
    icon: { src: asset("herdr-tools-logo.svg"), bg: "#202020", pad: 0 },
    ai: 3,
    period: "2026.11 ~ 2026.12",
    links: [{ label: "GitHub", href: "https://github.com/DoHyuk-Centric/herdr-tools", primary: true }],
    shot: {
      src: asset("herdr-tools-shot.webp"),
      alt: "Agents 목록의 적용 전, 지금 Space만 보기, 전체 Space 보기를 나란히 비교한 화면",
    },
    problem: "Herdr를 쓰다 보니 설정 화면에 없는 기능이 하나씩 아쉬웠습니다.",
    problemSub:
      "기본 기능을 덮어쓰지 않는 별도 mod로 하나씩 만들어, 필요한 것만 설치하고 파일만 지우면 없어지게 했습니다.",
    groups: [
      {
        title: "Agents Scope",
        items: ["Alt+A"],
        desc: "Agents 목록을 지금 있는 Space로 좁히고, 다른 Space 소식은 한 줄로 알리기",
      },
      {
        title: "Default Shell",
        items: ["명령 팔레트"],
        desc: "새 터미널이 열릴 셸을 내 컴퓨터에 설치된 셸 목록에서 고르기",
      },
      {
        title: "Session Notes",
        items: ["Alt+N", "로컬 파일"],
        desc: "터미널마다 두는 비공개 노트, 쓰는 대로 저장",
      },
      {
        title: "Tool List",
        items: ["명령 팔레트"],
        desc: "설치된 도구를 한곳에서 켜고 끄고, 새 도구를 설치 · 업데이트 · 제거",
      },
      {
        title: "도구 목록 검사",
        items: ["Node.js", "GitHub Actions"],
        desc: "도구 폴더에서 목록 파일을 만들고, 서로 어긋나면 검사에서 실패",
      },
      {
        title: "다시 만드는 설명서",
        items: ["RECIPE.md"],
        desc: "도구마다 에이전트가 처음부터 다시 만들 수 있는 설명서를 함께 두기",
      },
    ],
  },
  {
    slug: "ai-token",
    name: "ai-token",
    kind: "사용량 대시보드",
    tagline: "Claude Code · Codex 토큰 사용량을 매일 쌓아 보여 주는 도구",
    icon: { src: asset("ai-token-logo.svg"), bg: "#FFF1E9", pad: 0 },
    ai: 3,
    period: "2026.12",
    links: [{ label: "GitHub", href: "https://github.com/DoHyuk-Centric/ai-token", primary: true }],
    shot: {
      src: asset("ai-token-shot.webp"),
      alt: "대시보드의 기간 화면, 누적 토큰과 사용한 날 수 카드 아래로 Claude와 OpenAI의 일별 사용량 막대 차트",
    },
    problem: "Claude Code는 대화 기록을 약 30일만 보관해서, 그때그때 세면 오래된 사용량이 빠졌습니다.",
    problemSub:
      "매일 수집해 지워지기 전의 사용량을 기록으로 남기고, 프로젝트별 · 날짜별로 볼 수 있게 했습니다.",
    groups: [
      {
        title: "매일 수집",
        items: ["ccusage", "SQLite", "작업 스케줄러"],
        desc: "같은 기록이 다시 들어오면 더 큰 값만 반영해, 로그가 지워져도 누적량이 줄지 않게 저장",
      },
      {
        title: "대시보드",
        items: ["오늘", "기간"],
        desc: "프로젝트별 하루 사용량과 일별 · 모델별 · 월별 누적 보기",
      },
      {
        title: "프로젝트 구분",
        items: ["작업 폴더"],
        desc: "작업한 폴더로 프로젝트를 나누고, 앱이 만든 임시 폴더는 한 묶음으로",
      },
      {
        title: "잠가서 올리기",
        items: ["AES-256-GCM", "PBKDF2", "Web Crypto"],
        desc: "PC에서 비밀번호로 암호화해 올리고, 브라우저에서 풀어 보기",
      },
      {
        title: "함께 쓰는 사이트",
        items: ["Cloudflare Workers", "KV", "Access"],
        desc: "한 주소를 여러 사람이 쓰되, 로그인한 사람의 암호문만 내주기",
      },
      {
        title: "설치 없이 실행",
        items: ["Node.js 22"],
        desc: "Node에 들어 있는 기능만 써서 따로 설치할 패키지 없이 실행",
      },
    ],
  },
];

// ==================== 조회: 주소 · 이름으로 도구 찾기, 다음 도구 ====================
export const toolHref = (slug: string) => `/tools/${slug}`;

export function findTool(slug: string) {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function findNextTool(slug: string) {
  const at = TOOLS.findIndex((tool) => tool.slug === slug);
  return TOOLS[(at + 1) % TOOLS.length];
}

// ==================== 변환: 도구를 상세 Hero가 쓰는 모양으로 ====================
export function toToolHero(tool: ToolDetail): DetailHeroData {
  return {
    logo: tool.icon.src,
    role: tool.kind,
    ai: tool.ai,
    award: "",
    period: tool.period,
    title: tool.name,
    tagline: tool.tagline,
    links: tool.links,
    notice: "",
    noticeIcon: "info",
    shot: tool.shot?.src ?? "",
    shotAlt: tool.shot?.alt ?? "",
    stats: [],
    problem: tool.problem,
    problemSub: tool.problemSub,
  };
}
