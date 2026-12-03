"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";

import { useOnScreen } from "@/hooks/use-on-screen";
import { prefersReducedMotion } from "@/lib/motion";

import { buildMascot, type MascotFrame, type MascotMood, type MascotPose } from "./mascot-model";

type BubbleSide = "top" | "right" | "left";

type MascotProps = {
  pose?: MascotPose;
  mood?: MascotMood;
  /** 말풍선 문장. 비우면 말풍선 없음 */
  say?: string;
  bubble?: BubbleSide;
  /** 위쪽 말풍선의 가로 기준점 (0 = 왼쪽 끝이 캐릭터 가운데, 1 = 오른쪽 끝). 화면 가장자리에서 잘리지 않게 조절 */
  bubbleAlign?: number;
  size?: number;
  tone?: "light" | "dark";
};

// ==================== 시계: 둥실거림 · 깜빡임, 몸을 마우스 쪽으로 돌리기 ====================
function useMascotFrame(rootRef: React.RefObject<HTMLElement | null>, running: boolean) {
  const [frame, setFrame] = useState<MascotFrame>({ t: 0, turn: 0, tilt: 0 });
  const aimRef = useRef({ turn: 0, tilt: 0 });

  useEffect(() => {
    const followPointer = (event: MouseEvent) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
      const ny = (event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
      aimRef.current = {
        turn: Math.max(-1, Math.min(1, nx)),
        tilt: Math.max(-1, Math.min(1, ny)),
      };
    };
    window.addEventListener("mousemove", followPointer, { passive: true });
    return () => window.removeEventListener("mousemove", followPointer);
  }, [rootRef]);

  useEffect(() => {
    if (!running || prefersReducedMotion()) return;
    let raf = 0;
    const tick = (t: number) => {
      setFrame((prev) => ({
        t,
        turn: prev.turn + (aimRef.current.turn - prev.turn) * 0.08,
        tilt: prev.tilt + (aimRef.current.tilt - prev.tilt) * 0.08,
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  return frame;
}

// ==================== 말풍선: 위치와 꼬리 ====================
function bubblePlacement(side: BubbleSide, align: number) {
  if (side === "right") {
    return {
      box: { left: "calc(100% - 16px)", top: "6%" },
      tail: { left: -5, top: 14, transform: "rotate(135deg)" },
    };
  }
  if (side === "left") {
    return {
      box: { right: "calc(100% - 16px)", top: "6%" },
      tail: { right: -5, top: 14, transform: "rotate(-45deg)" },
    };
  }
  return {
    box: { left: "50%", bottom: "calc(100% - 6px)", transform: `translateX(-${align * 100}%)` },
    tail: { left: `${align * 100}%`, bottom: -5, transform: "rotate(45deg)" },
  };
}

function SpeechBubble({ say, side, align, onDark }: { say: string; side: BubbleSide; align: number; onDark: boolean }) {
  const { box, tail } = bubblePlacement(side, align);
  // 흰 카드와 구분되도록 아주 옅은 회색
  const background = onDark ? "#191919" : "#F5F5F5";
  const line = onDark ? "#2A2A2A" : "#E3E3E3";
  return (
    <div
      className="absolute z-[2] w-max max-w-[260px] rounded-[14px] px-3.5 py-[9px] text-[13px] leading-[1.45] font-semibold tracking-[-0.01em] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_28px_-12px_rgba(0,0,0,0.18)]"
      style={{ ...box, background, border: `1px solid ${line}`, color: onDark ? "#EEEEEE" : "#202020" }}
    >
      {say}
      <span
        aria-hidden="true"
        className="absolute size-[9px]"
        style={{ ...tail, background, borderRight: `1px solid ${line}`, borderBottom: `1px solid ${line}` }}
      />
    </div>
  );
}

// ==================== 화면: 그림자 · 3D 몸 · 말풍선 ====================
export const Mascot = memo(function Mascot({
  pose = "wave",
  mood = "normal",
  say = "",
  bubble = "top",
  bubbleAlign = 0.3,
  size = 260,
  tone = "light",
}: MascotProps) {
  const onDark = tone === "dark";
  const [rootRef, onScreen] = useOnScreen<HTMLDivElement>();
  const frame = useMascotFrame(rootRef, onScreen);
  const model = buildMascot({ size, pose, mood, onDark, frame });
  const { shadow } = model;

  return (
    <div ref={rootRef} className="relative inline-block font-suit" style={{ width: model.width, height: model.height }}>
      <span
        aria-hidden="true"
        className="absolute left-1/2 rounded-full"
        style={{
          top: shadow.top,
          width: shadow.width,
          height: shadow.height,
          marginLeft: -shadow.width / 2,
          background: `radial-gradient(closest-side, rgba(0,0,0,${shadow.alpha}), rgba(0,0,0,0))`,
          transform: `scale(${shadow.scale.toFixed(3)})`,
        }}
      />
      <div
        role="img"
        aria-label={`Claude Code 캐릭터${say ? `, 말풍선: ${say}` : ""}`}
        className="absolute inset-0"
        style={{ perspective: model.perspective }}
      >
        <div
          className="absolute left-1/2 size-0"
          style={{ top: model.originTop, transformStyle: "preserve-3d", transform: model.bodyTransform }}
        >
          {model.faces.map((face, index) => (
            <span key={index} className="absolute box-border" style={faceStyle(face)} />
          ))}
        </div>
      </div>
      {say && <SpeechBubble say={say} side={bubble} align={bubbleAlign} onDark={onDark} />}
    </div>
  );
});

function faceStyle(face: ReturnType<typeof buildMascot>["faces"][number]): CSSProperties {
  return {
    left: -face.w / 2,
    top: -face.h / 2,
    width: face.w,
    height: face.h,
    background: face.background,
    transform: face.transform,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    borderRadius: face.radius,
    border: face.border,
    opacity: face.opacity,
  };
}
