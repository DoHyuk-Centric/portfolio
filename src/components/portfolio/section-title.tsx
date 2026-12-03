import type { CSSProperties } from "react";

/** 메인 섹션 큰 제목 (Jua). 부모의 data-play가 켜지면 흐릿한 상태에서 떠오른다. */
export function SectionTitle({ children }: { children: string }) {
  return (
    <h2
      className="reveal m-0 font-jua text-[64px] leading-[1.05] font-normal tracking-[-0.02em] tb:text-[96px] dt:text-[128px]"
      style={{ "--ry": "0.3em", "--rb": "14px", "--rd": "1s" } as CSSProperties}
    >
      {children}
    </h2>
  );
}
