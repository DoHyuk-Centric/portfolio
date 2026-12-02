# 포트폴리오 디자인 인계서

디자이너 세션에서 만든 디자인을 프론트엔드 세션이 그대로 구현하기 위한 문서입니다.
기준 디자인은 Claude Design 캔버스입니다. 이 문서와 캔버스가 다르면 **캔버스가 기준**입니다.

- 캔버스: https://claude.ai/artifact/Hx86cD8WADcy6dyPv2mg2p
  - 보드 원본은 Artifact 도구 `action: "read"`, `path: "project/<보드>.dc.html"`로 읽을 수 있습니다.
- 이 폴더
  - `projects/*.json` — 상세 페이지 7개의 내용 데이터 (화면에 들어가는 글자는 전부 여기 있음)
  - `diagrams/*-arch.html`, `*-flow.html` — 프로젝트별 전체 아키텍처 · 흐름도 마크업 (절대 위치 + SVG 화살표)
  - `assets/` — 로고 · 대표 화면 이미지

---

## 1. 페이지 구성

| 페이지 | 캔버스 보드 | 비고 |
|---|---|---|
| 메인 | `Main.dc.html` (메인 페이지 › 메인 페이지 전체) | 섹션별 보드: `Hero` · `Index`(About Me) · `SkillMonitor`(Skill Level) · `Projects` · `About`(Journey · Contact · 푸터) |
| 상세 7개 | 상세 페이지 › `KantoDetail` · `FrontieDetail` · `MbpDetail` · `BlogDetail` · `BlogV2Detail` · `RecibiDetail` · `MaxDetail` | 같은 틀, 데이터만 다름 |

제안 라우트 (정적 배포라 `generateStaticParams`로 7개를 미리 생성):

```
/                       메인
/projects/[slug]        상세 — slug는 projects/*.json의 slug
                        kanto · frontie · markdown-block-preview · blog · blog-v2 · recibi · max-portal
```

메인 Projects 카드의 링크는 모두 이 상세 페이지로 갑니다. 상세 맨 아래 "Next Project"는 아래 순서로 한 바퀴 돕니다.

Kanto → Frontie → markdown-block-preview → 개인 블로그 → 개인 블로그 v2 → 레시비 → MAX Portal → Kanto

---

## 2. 상세 페이지 구조

위에서 아래로 이 순서입니다. 섹션 사이 간격은 `secTop`(데스크톱 160px).

1. **Hero** — `DetailHero`
2. **My Role / Features** — 팀 프로젝트(`team: true`)는 제목 "My Role", 개인 프로젝트는 "Features"
   1. 역할 카드 `DetailLead` — `leads`가 있을 때만. 제목은 `leadTitle` (Kanto "Tech Lead", 레시비 "PM", MAX "FE")
   2. 묶음 제목 — `groupsTitle`이 있을 때만 (레시비 "FE")
   3. 기능 묶음 `DetailFeatureGroups`
   4. AI 활용과 핵심 구조 `DetailStories` — 소제목: 팀 "Features · AI 활용과 핵심 구조", 개인 "AI 활용과 핵심 구조"
3. **Architecture** — 소제목 `architecture.sub`
   1. 흰 카드 "전체 아키텍처" + `diagrams/<slug>-arch.html`
   2. 흰 카드 `architecture.flowTitle` (기본 "화면 흐름도", markdown-block-preview는 "데이터 흐름") + `diagrams/<slug>-flow.html`
4. **Troubleshooting** — 소제목 "트러블슈팅 · 문제 → 원인 → 해결 → 결과", `DetailTroubles`
5. **Next Project** — `DetailNext`
6. 푸터 `SiteFooter` (메인과 같음), 맨 위 헤더 `SiteHeader`

---

## 3. 공통 컴포넌트 (캔버스 › 컴포넌트 › "상세 페이지 컴포넌트")

모든 컴포넌트는 화면 너비로 치수를 바꿉니다 (아래 5절 토큰). 값이 비면 해당 요소는 **아예 렌더하지 않습니다.**

### DetailHero
| prop | 내용 |
|---|---|
| `logo` | 로고 이미지. 없으면 숨김. 44px 흰 둥근 틀(13px) 안 |
| `badge` (JSON의 `hero.role`) | 검은 역할 뱃지 (예: "Tech Lead", "PM · FE", "FE"). **빈 문자열이면 숨김** — 개인 프로젝트는 비움 |
| `ai` | 1~3. 칩 이름이 단계를 따름: 1 Hand-made · 2 Pair Coding · 3 AI-Native. 막대 3개 중 단계만큼 주황 |
| `award` | 꿀색 칩. 없으면 숨김 |
| `period` | 회색 한 줄 |
| `title` | Jua 큰 제목. **12자 넘으면 글자 크기 × 0.62** (줄바꿈 방지, 예: markdown-block-preview) |
| `tagline` | 24px 한 줄 소개 |
| `links` | 버튼들. `primary: true`는 검정 + →, 나머지는 흰 테두리 |
| `notice` | 주황 안내문 + 슬픈 얼굴 아이콘 (Kanto 배포 중단 안내). 없으면 숨김 |
| `shot`, `shotAlt` | 대표 화면. 흰 32px 둥근 카드 안 20px 둥근 이미지. **브라우저 틀 씌우지 않음** (이미지에 이미 있는 경우가 있음) |
| `stats` | 가운데 정렬 숫자 카드. **비어 있으면 줄 전체 숨김** (지금은 Kanto · markdown-block-preview만 있음) |
| `problem`, `problemSub` | 문제 카드. 라벨 없이 바로 굵은 문장 + 회색 문장 |

등장 연출: 텍스트 묶음은 0.9s 동안 아래 24px → 제자리 + 페이드, 대표 화면은 0.2s 늦게 40px에서 올라옴 (`cubic-bezier(.16,1,.3,1)`).

### DetailLead
검은 32px 둥근 카드, 왼쪽 위 Jua 40px 제목, 흰 카드 4칸(데스크톱 4열). 칸마다 주황 번호 · 제목 · 회색 줄 목록(칩 아님, 줄바꿈 없음).

### DetailFeatureGroups
흰 24px 둥근 카드, 3열. 카드마다 주황 번호 + 제목, 회색 `where`, 그 아래 **기술 칩**(#F5F5F5 알약, 13px, 줄바꿈 없음).
마지막 줄이 비지 않게: 카드 수 % 3 == 1 → 마지막 카드 `grid-column: 1 / -1`, == 2 → `span 2`.

### DetailStories
기능마다 흰 32px 카드: 번호 · Jua 32px 제목 · 회색 설명(`lead`) · 결과 칩(살구색, 큰 값 + 작은 설명) · 아래 2열.
- 왼쪽 "AI 활용": 단계 목록. 동그라미 번호 색 — 나 = 검정, AI = 주황. 데이터는 `[누가, 단계, 설명]`
- 오른쪽 "핵심 구조 및 코드" + 파일명: 검은(#111) 코드 블록, JetBrains Mono 12.5px

### DetailTroubles
흰 32px 카드 2열(1.5 : 1). 왼쪽: 번호 · 제목 · 단계 목록(태그 알약: 원인 · 결과는 꿀색 #FFC53D, 문제 · 해결은 #F0F0F0). 오른쪽: 검은 지표 카드 — 회색 라벨, 꿀색 Jua 큰 값, 설명.

### DetailNext
흰 32px 카드, "Next Project"(갈색) + 로고 48px + Jua 큰 이름, 오른쪽 →. 호버 시 4px 떠오르고 화살표 8px 이동 · 주황, 그림자 진해짐 (스프링 `cubic-bezier(.34,1.56,.64,1)`).

### DetailHeading
섹션 제목 Jua(데스크톱 64px) + 선택 소제목(17px 굵게, #A85D44).

---

## 4. 다이어그램 규칙 (전체 아키텍처 · 흐름도)

`diagrams/`의 마크업을 그대로 옮겨도 되고, 컴포넌트로 다시 만들어도 됩니다. 다시 만들 때 지킬 것:

- 상자 높이 64px 통일, 아이콘 타일(검정 36~40px, 흰 선 아이콘) + 이름만. **상자 안 설명 문장 없음**
- 화살표는 **가로 · 세로 직선만** (꺾을 때 직각), 상자 사이 약 60px, 교차 · 겹침 없음, 라벨은 선 옆 흰 알약
- 범례(LEGEND) 없음
- 직접 만든 부분: 꿀색 채움 #FFE08A + 테두리 #E8A900 (2px). 나머지 흰 상자 테두리 #D4D4D4
- 영역(런타임 경계) 배경: 기본 #F0F0F0, Supabase #E2F4E9 / #7CC79A, 로그인 후 #FCE6D9, 관리자 #E6E6E6. 외부 서비스 상자 #E6E6E6 + 회색 아이콘
- 흐름도의 화면 카드는 미니 와이어프레임 썸네일 + 이름 + 경로 + 권한 뱃지. **화면이 아닌 것(파일, 끝 상태)은 화면 카드로 그리지 않음** — 파일은 문서 아이콘 상자, 끝 상태(예: 빌드 중단)는 빨간 테두리 알약
- 폭 1160px 고정, 좁은 화면에서는 카드 안 가로 스크롤 (`overflow-x: auto`). `role="img"` + 흐름을 문장으로 적은 `aria-label` 유지

---

## 5. 디자인 토큰

캔버스 › 디자인 시스템 › `DesignSystem.dc.html`(기준표)이 원본입니다. 상세에서 쓰는 값:

| 구분 | 값 |
|---|---|
| 배경 | #FFF7C2 |
| 글자 | #202020, 보조 #646464 / #8D8D8D / #B4B4B4 |
| 강조 | Clawd 주황 #D77757, 주황 글자 #A85D44, 살구 #FFF1E9, 꿀 #FFC53D |
| 선 | #E3E3E3 / #EDEDED / #F3F3F3, 어두운 카드 #111111 · #202020 |
| 글꼴 | 제목 Jua, 본문 SUIT(400/600/700/800), 코드 JetBrains Mono |
| 둥글기 | 32 / 24 / 18 / 14, 알약 999 |

화면 너비별 치수 (desktop ≥ 1100 · tablet ≥ 720 · mobile):

| 토큰 | desktop | tablet | mobile |
|---|---|---|---|
| gutter | 40 | 28 | 16 |
| 컨테이너 | max 1240 | | |
| heroPad (위) | 96 | 72 | 48 |
| titleFs (Hero 제목) | 128 | 96 | 64 |
| secTop | 160 | 128 | 96 |
| secFs | 64 | 48 | 40 |
| gap | 20 | 14 | 14 |
| cardPad | 32 | 28 | 20 |
| 기능 묶음 열 | 3 | 2 | 1 |
| 역할 카드 열 | 4 | 2 | 1 |
| Stories · Troubles | 2열 | 1열 | 1열 |
| metricFs | 64 | 48 | 48 |
| Next 이름 | 64 | 48 | 40 |

---

## 6. 글 작성 원칙 (사용자 요청)

- 설명 문장은 최소. 제목 + 짧은 칩 위주, 제목 밑 설명 문단 · 활동 통계(PR · 커밋 수) 넣지 않음
- 팀 프로젝트는 **본인이 한 일만**. 역할은 검은 역할 카드로 분명히
- 칩은 그 기능에 실제로 쓴 기술 (저장소 근거)

---

## 7. 확인이 필요한 것

- markdown-block-preview 대표 이미지 안의 "63 → 7" 수치는 저장소에서 근거를 찾지 못함
- MAX Portal 기간 표기: 메인 Projects는 "2026.10 ~ 2026.11 · 팀", 상세는 "5인 팀 · 인턴"
- markdown-block-preview 기간: 메인 "2026.03", 상세 "2026.03 ~ 2026.07"
- 개인 블로그 v2는 실제 배포 주소가 확인되지 않아 GitHub 링크만 있음
- 헤더 워드마크 최종안(캔버스 › 디자인 시스템 › 헤더 워드마크 시안, 현재 시안 A)
