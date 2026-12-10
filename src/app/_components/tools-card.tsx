"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PublicImage } from "@/components/portfolio/public-image";
import { TOOLS, toolHref, type ToolDetail } from "@/data/tools";

/** 위 카테고리 카드와 맞추는 치수 */
export type ToolsCardSize = {
  cardPad: number;
  gap: number;
  catFs: number;
  projFs: number;
  rowH: number;
  thumb: number;
  /** 모바일: 제목과 도구를 세로로 쌓는다 */
  stacked: boolean;
};

// ==================== 도구 조각: 아이콘 타일 ====================
function ToolTile({ icon, size, hover }: { icon: ToolDetail["icon"]; size: number; hover: boolean }) {
  return (
    <span
      className="relative block flex-none overflow-hidden rounded-[14px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
      style={{
        width: size,
        height: size,
        background: icon.bg,
        transform: `rotate(${hover ? -6 : 0}deg) scale(${hover ? 1.08 : 1})`,
        transition: "transform 0.45s cubic-bezier(.34,1.8,.5,1)",
      }}
    >
      <span className="absolute" style={{ inset: icon.pad }}>
        <PublicImage
          src={icon.src}
          alt=""
          className="block size-full object-contain"
          style={{ imageRendering: icon.pixel ? "pixelated" : "auto" }}
        />
      </span>
    </span>
  );
}

// ==================== 도구 한 칸: 타일 · 이름 · 종류 칩 · 화살표 (누르면 상세 페이지) ====================
function ToolItem({ tool, index, play, size }: { tool: ToolDetail; index: number; play: boolean; size: ToolsCardSize }) {
  const [hover, setHover] = useState(false);
  const enterDelay = `${hover ? 0 : (0.75 + index * 0.08).toFixed(2)}s`;

  return (
    <Link
      href={toolHref(tool.slug)}
      aria-label={`${tool.name}, ${tool.kind}, ${tool.tagline}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className="relative box-border flex min-w-0 items-center gap-3 rounded-[18px] px-3 text-inherit no-underline"
      style={{
        height: size.rowH,
        background: hover ? "#FFF1E9" : "transparent",
        opacity: play ? 1 : 0,
        transform: `translateX(${play ? 0 : -12}px)`,
        transition: `background 0.25s, opacity 0.35s ${enterDelay}, transform 0.6s cubic-bezier(.16,1,.3,1) ${enterDelay}`,
      }}
    >
      <ToolTile icon={tool.icon} size={size.thumb} hover={hover} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate font-jua leading-[1.25]" style={{ fontSize: size.projFs }}>
          {tool.name}
        </span>
        <span className="truncate text-[12px] leading-none font-semibold text-ink-3">{tool.kind}</span>
      </span>
      <ArrowRight
        size={18}
        aria-hidden="true"
        className="flex-none text-clawd-ink"
        style={{
          opacity: hover ? 1 : 0,
          transform: `translateX(${hover ? 0 : -8}px)`,
          transition: "opacity 0.2s, transform 0.35s cubic-bezier(.34,1.8,.5,1)",
        }}
      />
    </Link>
  );
}

// ==================== Tools 카드: 카테고리 카드 3장 아래의 길쭉한 카드 ====================
export function ToolsCard({ play, size }: { play: boolean; size: ToolsCardSize }) {
  return (
    <article
      aria-label="Tools"
      className="box-border flex rounded-[32px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_22px_44px_-26px_rgba(0,0,0,0.25)]"
      style={{
        marginTop: size.gap,
        padding: size.cardPad,
        flexDirection: size.stacked ? "column" : "row",
        alignItems: size.stacked ? "stretch" : "center",
        gap: size.stacked ? 14 : size.gap,
        opacity: play ? 1 : 0,
        transform: `translateY(${play ? 0 : 32}px)`,
        transition: "opacity 0.8s cubic-bezier(.16,1,.3,1) 0.56s, transform 0.8s cubic-bezier(.16,1,.3,1) 0.56s",
      }}
    >
      <div className="flex flex-none items-baseline justify-between gap-3" style={{ paddingRight: size.stacked ? 0 : 12 }}>
        <h3 className="m-0 font-jua leading-[1.05] font-normal tracking-[-0.01em]" style={{ fontSize: size.catFs }}>
          Tools
        </h3>
        <span className="font-jua text-[15px] text-ink-3">{TOOLS.length}개</span>
      </div>
      <div
        className="grid min-w-0 flex-1"
        style={{
          gridTemplateColumns: size.stacked ? "minmax(0, 1fr)" : `repeat(${TOOLS.length}, minmax(0, 1fr))`,
          gap: size.stacked ? 0 : 8,
        }}
      >
        {TOOLS.map((tool, i) => (
          <ToolItem key={tool.slug} tool={tool} index={i} play={play} size={size} />
        ))}
      </div>
    </article>
  );
}
