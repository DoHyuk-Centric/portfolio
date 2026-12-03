// Skill Level 섹션 데이터: 기술 분야와 세부 기술 레벨(1~5), 근거 프로젝트

/** 근거 프로젝트 → 상세 페이지 */
export const EVIDENCE_PROJECTS = {
  kanto: { label: "Kanto", href: "/projects/kanto" },
  frontie: { label: "Frontie", href: "/projects/frontie" },
  mbp: { label: "mbp", href: "/projects/markdown-block-preview" },
  max: { label: "MAX Portal", href: "/projects/max-portal" },
} as const;

export type EvidenceKey = keyof typeof EVIDENCE_PROJECTS;

export type Skill = { name: string; note: string; lv: number; ev: EvidenceKey[] };
export type SkillGroup = { key: string; name: string; desc: string; skills: Skill[] };

export const SKILL_GROUPS: SkillGroup[] = [
  {
    key: "design",
    name: "디자인·UI",
    desc: "반응형 화면과 디자인 시스템으로 일관된 UI를 만듭니다.",
    skills: [
      { name: "반응형 UI·플로팅 버튼", note: "공지사항 반응형, 플로팅 버튼 UI", lv: 4, ev: ["kanto"] },
      { name: "디자인 시스템 활용", note: "Tailwind, shadcn/ui 기반 컴포넌트", lv: 3, ev: ["kanto", "frontie"] },
      { name: "코드 블록 하이라이팅", note: "Shiki로 언어별 색 구분", lv: 3, ev: ["frontie"] },
      { name: "다크 모드 테마", note: "밤에 공부하는 사용자를 위한 테마", lv: 3, ev: ["frontie"] },
      { name: "신뢰도 시각화", note: "망고 지수 UI", lv: 3, ev: ["kanto"] },
      { name: "디자인 토큰·공통 컴포넌트", note: "Figma 변수를 토큰으로, 표·탭·확인 창 공통화", lv: 4, ev: ["max"] },
      { name: "첫 방문 안내 투어", note: "화면 부품을 하나씩 비추며 설명", lv: 3, ev: ["max"] },
    ],
  },
  {
    key: "chat",
    name: "실시간 채팅",
    desc: "사람 사이 채팅부터 AI 답변 스트리밍까지 다뤘습니다.",
    skills: [
      { name: "Realtime 메시지", note: "Supabase Realtime 실시간 렌더링", lv: 4, ev: ["kanto"] },
      { name: "읽음 처리·도배 방지", note: "Zustand 스토어 설계부터 구현", lv: 4, ev: ["kanto"] },
      { name: "메시지 페이지네이션", note: "긴 대화 이전 기록 불러오기", lv: 3, ev: ["kanto"] },
      { name: "AI 답변 스트리밍·중지", note: "생각 요약·진행 상태 표시, ESC 중지", lv: 5, ev: ["frontie"] },
      { name: "대화방 관리·기록 저장", note: "주제별 대화방, 브라우저에 기록 보관", lv: 3, ev: ["frontie"] },
      { name: "이미지 첨부 질문", note: "에러 화면·시안을 함께 보내기", lv: 3, ev: ["frontie"] },
    ],
  },
  {
    key: "search",
    name: "검색·필터링",
    desc: "많은 게시물 속에서 원하는 것을 빨리 찾게 합니다.",
    skills: [
      { name: "통합 검색", note: "카테고리 선택 후 검색", lv: 3, ev: ["kanto"] },
      { name: "카테고리·지역 필터", note: "중고거래·부동산 목록", lv: 3, ev: ["kanto"] },
      { name: "표 비교 목록", note: "구인구직 급여·근무 시간·D-N", lv: 2, ev: ["kanto"] },
    ],
  },
  {
    key: "monitor",
    name: "모니터링·운영",
    desc: "오류와 사용량을 지표로 보고 운영 기준을 화면에서 바꿉니다.",
    skills: [
      { name: "오류 로그 연동", note: "Sentry", lv: 3, ev: ["kanto"] },
      { name: "관리자 감사 로그", note: "채팅·커뮤니티 문제 추적", lv: 4, ev: ["kanto"] },
      { name: "운영 기준 설정", note: "금칙어·스팸·도배 기준을 화면에서 변경", lv: 3, ev: ["kanto"] },
      { name: "어드민 관리 화면", note: "사용자·조직·공휴일·설정 내보내기/가져오기", lv: 4, ev: ["max"] },
      { name: "사용량 지표 분석", note: "Egress 대시보드로 원인 추적", lv: 3, ev: ["kanto"] },
    ],
  },
  {
    key: "perf",
    name: "성능 최적화",
    desc: "측정한 수치로 원인을 찾고 개선 폭을 확인합니다.",
    skills: [
      { name: "업로드 전 이미지 압축", note: "Egress 390MB → 64MB", lv: 4, ev: ["kanto"] },
      { name: "CDN 캐시 전략", note: "고유 경로 이미지만 1년 캐시", lv: 3, ev: ["kanto"] },
      { name: "변경 블록만 렌더링", note: "500블록 문서 약 93배, 이어 쓰면 덧붙이기만", lv: 5, ev: ["mbp"] },
      { name: "깜빡임·레이아웃 밀림 방지", note: "바뀌지 않은 블록·이미지는 그대로", lv: 4, ev: ["mbp"] },
      { name: "화면별 코드 분할", note: "첫 JS 744KB → 470KB", lv: 4, ev: ["max"] },
      { name: "1만 건 목록 표시", note: "최대 0.41초 (기준 2초), 주소로 상태 유지", lv: 4, ev: ["max"] },
    ],
  },
  {
    key: "a11y",
    name: "접근성",
    desc: "스크린리더와 키보드만으로도 모든 기능을 씁니다.",
    skills: [
      { name: "스크린리더 답변 요약", note: '"문단 N개, 코드 블록 M개" 먼저 안내', lv: 4, ev: ["frontie"] },
      { name: "제목 구조 탐색", note: "질문·답변·코드 블록을 H 키로 이동", lv: 4, ev: ["frontie"] },
      { name: "키보드 단축키", note: "Alt+J 답변 읽기 · Alt+I 입력창 · Alt+N 알림 대화", lv: 4, ev: ["frontie"] },
      { name: "완료 알림", note: "다른 대화를 봐도 알림음·음성으로 안내", lv: 4, ev: ["frontie"] },
      { name: "접근성 설정", note: "안내 켜고 끄기, 겹치는 단축키 직접 변경", lv: 3, ev: ["frontie"] },
    ],
  },
  {
    key: "render",
    name: "렌더링·SEO",
    desc: "화면 성격에 맞게 서버와 클라이언트 렌더링을 나눕니다.",
    skills: [
      { name: "SSR·CSR 분리", note: "상세는 SSR, 채팅은 CSR", lv: 3, ev: ["kanto"] },
      { name: "동적 OG 이미지", note: "상세 페이지별 메타데이터", lv: 3, ev: ["kanto"] },
      { name: "Server Actions 격리", note: "결제·신고·제재 로직", lv: 3, ev: ["kanto"] },
      { name: "마크다운 블록 분할", note: "marked 기반, 코드 블록 안 빈 줄 보호", lv: 4, ev: ["mbp"] },
      { name: "PDF 문서 뷰어", note: "pdf.js, 확대·전체보기, 그린 쪽은 다시 그리지 않음", lv: 3, ev: ["max"] },
    ],
  },
  {
    key: "data",
    name: "데이터·배포",
    desc: "결제 흐름과 배치 작업, 패키지 배포까지 경험했습니다.",
    skills: [
      { name: "에스크로 결제 흐름", note: "Xendit, 수령 확인 후 정산", lv: 3, ev: ["kanto"] },
      { name: "배치 스케줄링", note: "pg_cron으로 망고 지수 갱신", lv: 3, ev: ["kanto"] },
      { name: "npm 패키지 배포", note: "markdown-block-preview", lv: 4, ev: ["mbp"] },
      { name: "프레임워크 없는 라이브러리 API", note: "입력창·미리보기만 연결하면 동작", lv: 4, ev: ["mbp"] },
      { name: "역할별 서버 캐시 관리", note: "TanStack Query, 역할·세션 바뀌면 캐시 정리", lv: 4, ev: ["max"] },
      { name: "CSV 가져오기 미리보기", note: "적용 전 경고·변경 과정을 나눠 확인", lv: 3, ev: ["max"] },
    ],
  },
  {
    key: "qa",
    name: "테스트·품질",
    desc: "실제 서비스를 띄워 시나리오대로 검증하고 결과를 남깁니다.",
    skills: [
      { name: "E2E 통합 시나리오", note: "Playwright, 61개 테스트 모두 통과", lv: 4, ev: ["max"] },
      { name: "CI에서 전체 서비스 검증", note: "새 DB로 Compose 환경을 띄워 PR 라벨로 실행", lv: 4, ev: ["max"] },
      { name: "시연 영상·결과 보고서", note: "느린 녹화 모드, 실행 화면 요약표", lv: 3, ev: ["max"] },
      { name: "상태별 컴포넌트 스토리", note: "Storybook으로 화면 상태 정리", lv: 3, ev: ["max"] },
    ],
  },
];

/** Tech Stack 막대: [이름, 직접 다룬 정도(%)] */
export const TECH_STACK: [string, number][] = [
  ["TypeScript", 80],
  ["JavaScript", 80],
  ["React", 80],
  ["Next.js", 75],
  ["Tailwind", 75],
  ["Zustand", 70],
  ["Supabase", 65],
  ["TanStack Query", 60],
  ["Shiki", 50],
  ["marked", 50],
  ["Vite", 60],
  ["Playwright", 60],
  ["Storybook", 50],
  ["PostgreSQL", 45],
  ["npm 배포", 45],
];

// 분야 레벨 = 세부 레벨 평균. 탭 뱃지는 반올림한 정수, 원형 게이지는 평균을 그대로 %로.
export function scoreGroup(group: SkillGroup) {
  const average = group.skills.reduce((sum, skill) => sum + skill.lv, 0) / group.skills.length;
  return { lv: Math.round(average), score: Math.round((average / 5) * 100) };
}
