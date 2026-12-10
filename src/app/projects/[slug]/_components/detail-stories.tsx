import type { CSSProperties, ReactNode } from "react";

import type { DetailMistake, DetailNote, DetailStory, DetailTrouble } from "@/data/project-details";
import { PublicImage } from "@/components/portfolio/public-image";
import { cn } from "@/lib/utils";

import { DetailAccordion } from "./detail-accordion";
import { DetailTabs, type DetailTab } from "./detail-tabs";

// 네 목록 모두 제목만 보이는 접힌 카드로 그리고, 본문은 아래 조각들이 채운다

const DARK_CARD = "flex flex-col justify-center rounded-3xl bg-[#111111] p-7 text-[#EEEEEE]";

// ==================== 조각: 이름표가 붙은 단계 줄 (트러블슈팅 · 설계 실수가 함께 쓴다) ====================
// AI가 한 일(조사 · 제안)은 살구색으로 구분한다
const AI_TAGS = ["AI 활용"];

function tagTone(tag: string, strongTags: string[]) {
  if (AI_TAGS.includes(tag)) return "bg-apricot text-clawd-ink";
  return strongTags.includes(tag) ? "bg-honey" : "bg-[#F0F0F0]";
}

function TaggedSteps({ steps, strongTags }: { steps: string[][]; strongTags: string[] }) {
  return (
    <ol className="m-0 list-none p-0">
      {steps.map(([tag, text], k) => (
        <li key={k} className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 border-t border-[#F3F3F3] py-3">
          <span
            className={cn(
              "inline-flex justify-center self-start rounded-full py-1 text-[12px] font-bold",
              tagTone(tag, strongTags)
            )}
          >
            {tag}
          </span>
          <span className="text-[14px] leading-[1.65] whitespace-pre-line text-[#3A3A3A]">{text}</span>
        </li>
      ))}
    </ol>
  );
}

// ==================== AI 활용: 기능마다 나와 AI가 주고받은 단계 ====================
function AiSteps({ steps }: { steps: string[][] }) {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 dt:grid-cols-3 dt:gap-3.5">
      {steps.map(([who, stage, text], k) => (
        <li key={k} className="rounded-[20px] bg-[#F7F7F7] p-[22px]">
          <span className="flex items-center gap-2.5">
            <span className={cn("size-2.5 rounded-full", who === "AI" ? "bg-clawd" : "bg-ink")} />
            <b className="text-[15px] font-bold">
              {who} · {stage}
            </b>
          </span>
          <span className="mt-2.5 block text-[13px] leading-[1.6] text-ink-2">{text}</span>
        </li>
      ))}
    </ol>
  );
}

// 돌아보는 한 줄: 다시 한다면 이렇게 했으면 더 좋았겠다
function AiBetter({ text }: { text: string }) {
  return (
    <p className="mt-3.5 mb-0 flex flex-col gap-2 rounded-[20px] bg-apricot p-[22px] tb:flex-row tb:items-baseline tb:gap-3.5">
      <b className="flex-none text-[13px] font-bold text-clawd-ink">다시 한다면</b>
      <span className="text-[14px] leading-[1.65] text-ink">{text}</span>
    </p>
  );
}

function AiBody({ story }: { story: DetailStory }) {
  return (
    <>
      <AiSteps steps={story.ai} />
      {story.better && <AiBetter text={story.better} />}
    </>
  );
}

/** AI와 주고받은 단계가 적힌 기능만 보여 준다 */
export function DetailAiStories({ items }: { items: DetailStory[] }) {
  return (
    <DetailAccordion
      label="AI 활용 페이지"
      items={items.map((story) => ({ id: story.title, title: story.title, body: <AiBody story={story} /> }))}
    />
  );
}

// ==================== 기능 구현: 기능마다 설명 · 결과 수치 · 핵심 코드 ====================
function StoryResults({ results }: { results: DetailStory["results"] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {results.map((result) => (
        <span key={result.k} className="inline-flex flex-wrap items-baseline gap-2 rounded-full bg-apricot px-3.5 py-2">
          <span className="font-jua text-[20px]">{result.v}</span>
          <span className="text-[13px] font-bold text-clawd-ink">{result.k}</span>
        </span>
      ))}
    </div>
  );
}

function StoryCode({ file, code }: { file: string; code: string }) {
  return (
    <div className="min-w-0">
      <p className="m-0 text-[13px] font-semibold text-ink-3">{file}</p>
      <pre className="mt-3 mb-0 overflow-x-auto rounded-[20px] bg-[#111111] px-[22px] py-5 font-code text-[12.5px] leading-[1.7] whitespace-pre text-[#EEEEEE]">
        {code}
      </pre>
    </div>
  );
}

// 코드 조각이 없는 기능은 설명과 수치만 한 열로 그린다
function BuildBody({ story }: { story: DetailStory }) {
  return (
    <div className={cn("grid grid-cols-1 gap-6", story.code && "dt:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]")}>
      <div>
        {story.lead && <p className="m-0 max-w-[760px] text-[16px] leading-[1.6] text-ink-2">{story.lead}</p>}
        {story.results.length > 0 && <StoryResults results={story.results} />}
      </div>
      {story.code && <StoryCode file={story.file} code={story.code} />}
    </div>
  );
}

export function DetailBuildStories({ items }: { items: DetailStory[] }) {
  return (
    <DetailAccordion
      label="기능 구현 페이지"
      items={items.map((story) => ({ id: story.title, title: story.title, body: <BuildBody story={story} /> }))}
    />
  );
}

// ==================== 트러블슈팅: 증상 → 조사 → 원인 → 해결 → 결과 + 지표 카드 ====================
function TroubleBody({ trouble }: { trouble: DetailTrouble }) {
  return (
    <div className="grid grid-cols-1 gap-6 dt:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <TaggedSteps steps={trouble.steps} strongTags={["조사", "원인"]} />
      <MetricCard label={trouble.metricLabel} value={trouble.metric} note={trouble.metricNote} />
    </div>
  );
}

export function DetailTroubles({ items }: { items: DetailTrouble[] }) {
  return (
    <DetailAccordion
      label="트러블슈팅 페이지"
      items={items.map((trouble) => ({ id: trouble.title, title: trouble.title, body: <TroubleBody trouble={trouble} /> }))}
    />
  );
}

// ==================== 설계 실수: 처음 설계 → 드러난 문제 → 다시 설계 → 결과 + 배운 점 카드 ====================
// 배운 점이 아직 없으면 단계만 한 열로 그린다
function MistakeBody({ mistake }: { mistake: DetailMistake }) {
  return (
    <div className={cn("grid grid-cols-1 gap-6", mistake.lesson && "dt:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]")}>
      <TaggedSteps steps={mistake.steps} strongTags={["처음 설계", "다시 설계"]} />
      {mistake.lesson && <LessonCard lesson={mistake.lesson} />}
    </div>
  );
}

// ==================== 노트: 한 기능의 이야기를 카드 안 탭(결과 화면 → 설계 실수 → AI 활용 …)으로 ====================
function MetricCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className={DARK_CARD}>
      <span className="text-[13px] font-semibold text-ink-4">{label}</span>
      <span className="mt-2.5 block font-jua text-[48px] leading-none text-honey dt:text-[64px]">{value}</span>
      <span className="mt-2.5 block text-[14px] leading-[1.6]">{note}</span>
    </div>
  );
}

function LessonCard({ lesson }: { lesson: string }) {
  return (
    <div className={DARK_CARD}>
      <span className="text-[13px] font-semibold text-ink-4">배운 점</span>
      <span className="mt-2.5 block text-[18px] leading-[1.6] font-bold text-honey">{lesson}</span>
    </div>
  );
}

// 지표나 배운 점은 첫 탭의 단계 옆에 카드로 둔다
function findSideCard(note: DetailNote): ReactNode {
  if (note.metric) return <MetricCard {...note.metric} />;
  if (note.lesson) return <LessonCard lesson={note.lesson} />;
  return null;
}

// ---------- 줄글: 한 문장 요약 뒤에 본문이 이어진다. 꾸밈 없이 글자 크기 · 굵기 · 여백만 쓴다 ----------
// 문단 안의 **구절**은 굵게만 쓴다
function renderInline(text: string) {
  return text.split("**").map((piece, k) =>
    k % 2 === 1 ? (
      <strong key={k} className="font-bold text-ink">
        {piece}
      </strong>
    ) : (
      piece
    )
  );
}

// "1. 이름: 설명" 꼴의 줄은 번호 목록으로, 나머지 줄은 글로 나눈다
const OPTION_LINE = /^(\d+)\.\s*([^:]+):\s*(.+)$/;

function splitParagraph(paragraph: string) {
  const lines = paragraph.split("\n");
  return {
    textLines: lines.filter((line) => !OPTION_LINE.test(line)),
    options: lines.flatMap((line) => {
      const match = OPTION_LINE.exec(line);
      return match ? [{ no: match[1], name: match[2], desc: match[3] }] : [];
    }),
  };
}

// 번호 목록: 가는 줄로만 나눈 표 같은 줄 (번호 · 이름 · 설명)
function OptionRows({ options }: { options: { no: string; name: string; desc: string }[] }) {
  return (
    <ol className="m-0 mt-3.5 list-none border-b border-[#EAEAEA] p-0">
      {options.map((option) => (
        <li
          key={option.no}
          className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3 border-t border-[#EAEAEA] py-3 tb:grid-cols-[20px_104px_minmax(0,1fr)]"
        >
          <span className="text-[15px] leading-[1.7] font-semibold text-ink-3 tabular-nums">{option.no}</span>
          <b className="text-[15px] leading-[1.7] font-bold text-ink">{option.name}</b>
          <span className="col-start-2 text-[15px] leading-[1.7] text-[#444] tb:col-start-3">{option.desc}</span>
        </li>
      ))}
    </ol>
  );
}

// 요약: 탭의 첫 문단. 한 문장으로 무슨 일이었는지 먼저 말한다 (왼쪽 단)
function ProseSummary({ text }: { text: string }) {
  return (
    <p className="m-0 text-[19px] leading-[1.55] font-bold tracking-[-0.015em] text-ink dt:text-[22px] dt:leading-[1.5]">
      {text}
    </p>
  );
}

// 본문: 16px · 줄 간격 1.75 · 자간 -0.01em (한글 본문 기준)
function ProseParagraph({ paragraph }: { paragraph: string }) {
  const { textLines, options } = splitParagraph(paragraph);
  return (
    <div>
      <p className="m-0 text-[16px] leading-[1.75] tracking-[-0.01em] whitespace-pre-line text-[#333]">
        {renderInline(textLines.join("\n"))}
      </p>
      {options.length > 0 && <OptionRows options={options} />}
    </div>
  );
}

// 탭을 열면 요약 → 카드 → 문단 순서로 조금씩 늦게 들어온다 (방향은 탭 패널이 --tx로 넘긴다)
function enterAfter(step: number): CSSProperties {
  return { "--rdelay": `${0.05 + step * 0.06}s` } as CSSProperties;
}

type NoteSource = NonNullable<DetailNote["sources"]>[number];

// 첨부: 이 일을 당시 블로그에 남긴 글. 본문 끝에 출처처럼 붙인다 (새 창)
function ProseSources({ sources, step }: { sources: NoteSource[]; step: number }) {
  return (
    <div className="tab-in mt-2 max-w-[640px] border-t border-[#EAEAEA] pt-4 font-suit" style={enterAfter(step)}>
      <ul aria-label="당시 블로그에 남긴 글" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {sources.map((source) => (
          <li key={source.href} className="flex flex-wrap items-baseline gap-x-2.5 text-[14px] leading-[1.6]">
            <a
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors duration-300 hover:decoration-ink"
            >
              {source.title}
              <span className="sr-only"> (새 창)</span>
            </a>
            <span className="text-[13px] text-ink-3 tabular-nums">{source.date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 본문 (오른쪽 단): 한글과 영문이 섞인 긴 글이라 Pretendard(font-sans)로 쓴다. 한 줄이 한글 40자 안팎을 넘지 않게 폭을 제한하고, 가는 세로줄로 왼쪽 단과 나눈다
function ProseBody({ paragraphs, sources }: { paragraphs: string[]; sources: NoteSource[] }) {
  return (
    <div className="flex flex-col gap-4 font-sans dt:border-l dt:border-[#EAEAEA] dt:pl-12">
      {paragraphs.map((paragraph, k) => (
        <div key={k} className="tab-in max-w-[640px]" style={enterAfter(k + 1)}>
          <ProseParagraph paragraph={paragraph} />
        </div>
      ))}
      {sources.length > 0 && <ProseSources sources={sources} step={paragraphs.length + 1} />}
    </div>
  );
}

// 왼쪽 단: 요약과 카드
function ProseAside({ summary, card }: { summary: string; card: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="tab-in" style={enterAfter(0)}>
        <ProseSummary text={summary} />
      </div>
      {card && (
        <div className="tab-in" style={enterAfter(1)}>
          {card}
        </div>
      )}
    </div>
  );
}

// 넓은 화면에서는 왼쪽에 요약과 카드, 오른쪽에 본문을 두어 카드 폭을 다 쓴다
function StagePanel({ paragraphs, card, sources }: { paragraphs: string[]; card: ReactNode; sources: NoteSource[] }) {
  const [summary, ...body] = paragraphs;
  return (
    <div className="grid grid-cols-1 items-start gap-6 pt-2 pb-1 break-keep dt:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dt:gap-12 dt:pt-4">
      <ProseAside summary={summary} card={card} />
      <ProseBody paragraphs={body} sources={sources} />
    </div>
  );
}

// 미리보기 탭: 구현한 화면을 먼저 보여 준다
function ShotPanel({ file, alt }: { file: string; alt: string }) {
  return (
    <div className="mx-auto max-w-[860px] rounded-[20px] bg-[#F5F5F5] p-2.5">
      <PublicImage
        src={`/portfolio/projects/${file}`}
        alt={alt}
        loading="lazy"
        className="block h-auto w-full rounded-[12px]"
      />
    </div>
  );
}

// 미리보기 탭: 화면 대신 기능 구조를 그린 그림을 보여 준다 (카드 폭에 맞춰 줄어든다)
function DiagramPanel({ html }: { html: string }) {
  return <div className="rounded-[20px] bg-[#FAFAFA] p-4 tb:p-6" dangerouslySetInnerHTML={{ __html: html }} />;
}

type NoteDiagrams = Record<string, string>;

// 그림이 있으면 그림을, 없으면 구현한 화면을 미리보기 탭으로 둔다
function toPreviewTab(note: DetailNote, diagrams: NoteDiagrams): DetailTab[] {
  const html = note.diagram ? diagrams[note.diagram] : undefined;
  if (html) return [{ id: "미리보기", label: "미리보기", count: 1, panel: <DiagramPanel html={html} /> }];
  if (note.shot) return [{ id: "미리보기", label: "미리보기", count: 1, panel: <ShotPanel {...note.shot} /> }];
  return [];
}

function toStageTabs(note: DetailNote): DetailTab[] {
  const sideCard = findSideCard(note);
  return note.stages.map((stage, i) => ({
    id: stage.tab,
    label: stage.tab,
    count: stage.paragraphs.length,
    // 카드와 첨부한 글은 첫 탭에만 둔다
    panel: (
      <StagePanel
        paragraphs={stage.paragraphs}
        card={i === 0 ? sideCard : null}
        sources={i === 0 ? (note.sources ?? []) : []}
      />
    ),
  }));
}

// 탭이 하나뿐이면 고를 것이 없으므로 탭 버튼 없이 내용만 보여 준다
function NoteBody({ note, diagrams }: { note: DetailNote; diagrams: NoteDiagrams }) {
  const tabs = [...toPreviewTab(note, diagrams), ...toStageTabs(note)];
  if (tabs.length === 1) return <div className="pt-1">{tabs[0].panel}</div>;
  return <DetailTabs compact tabs={tabs} />;
}

export function DetailNotes({ items, diagrams = {} }: { items: DetailNote[]; diagrams?: NoteDiagrams }) {
  return (
    <DetailAccordion
      label="노트 페이지"
      items={items.map((note) => ({
        id: note.title,
        title: note.title,
        body: <NoteBody note={note} diagrams={diagrams} />,
      }))}
    />
  );
}

export function DetailMistakes({ items }: { items: DetailMistake[] }) {
  return (
    <DetailAccordion
      label="설계 실수 페이지"
      items={items.map((mistake) => ({ id: mistake.title, title: mistake.title, body: <MistakeBody mistake={mistake} /> }))}
    />
  );
}
