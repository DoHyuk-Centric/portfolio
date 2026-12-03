"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { PublicImage } from "@/components/portfolio/public-image";
import { SectionTitle } from "@/components/portfolio/section-title";
import { useOnScreen } from "@/hooks/use-on-screen";
import { usePlayOnReach } from "@/hooks/use-play-on-reach";
import { useViewportSize, type ViewportSize } from "@/hooks/use-viewport-size";
import { cn } from "@/lib/utils";

import {
  CAPSULE_RADIUS,
  CapsuleMachine,
  INITIAL_VIEW,
  TRAY_HEIGHT,
  type MachineView,
} from "./capsule-machine";
import { capsuleByKey, emphasize, type Capsule } from "./capsules";
import { Sticker } from "./stickers";

// ==================== 치수: 화면 너비별 사진 크기와 칸 위치 ====================
// 넓은 화면에서는 칸의 왼쪽 위가 사진 원을 따라 오목하게 깎이고, 좁은 화면에서는 사진 아래에 칸이 온다.
type Geometry = { photo: number; slotLeft: number; slotPadLeft: number; notch: boolean; textSize: number };

const GEOMETRY: Record<ViewportSize, Geometry> = {
  desktop: { photo: 300, slotLeft: 196, slotPadLeft: 150, notch: true, textSize: 24 },
  tablet: { photo: 220, slotLeft: 144, slotPadLeft: 110, notch: true, textSize: 20 },
  mobile: { photo: 132, slotLeft: 0, slotPadLeft: 20, notch: false, textSize: 17 },
};

const PHOTO_GAP = 16;
const SLOT_TOP = 53; // "It's Me!" 줄(41px) + 간격 12px
const SLOT_RADIUS = 28;

// 칸 모양: 둥근 사각형인데, 왼쪽 위가 사진 원(+16px 간격)의 둘레를 따라 오목하게 깎인다
function slotShape(width: number, height: number, geometry: Geometry) {
  const W = width;
  const H = height;
  const R = SLOT_RADIUS;
  if (!geometry.notch) {
    const path = `M ${R} 0 L ${W - R} 0 Q ${W} 0 ${W} ${R} L ${W} ${H - R} Q ${W} ${H} ${W - R} ${H} L ${R} ${H} Q 0 ${H} 0 ${H - R} L 0 ${R} Q 0 0 ${R} 0 Z`;
    return { path, mask: undefined };
  }

  // 사진 원의 중심(칸 기준 좌표)과 깎을 반지름
  const cx = geometry.photo / 2 - geometry.slotLeft;
  const cy = geometry.photo / 2 - SLOT_TOP;
  const rr = geometry.photo / 2 + PHOTO_GAP;
  const xTop = cx + Math.sqrt(Math.max(0, rr * rr - cy * cy)); // 윗변과 만나는 점
  const yLeft = cy + Math.sqrt(Math.max(0, rr * rr - cx * cx)); // 왼변과 만나는 점
  // 곡선이 왼변에서 끝나면 왼변을 거쳐, 원이 아랫변까지 덮으면 아랫변에서 바로 곡선으로 올라간다
  const leftEdge =
    yLeft <= H - R
      ? `L ${R} ${H} Q 0 ${H} 0 ${H - R} L 0 ${yLeft.toFixed(1)}`
      : yLeft <= H
        ? `L 0 ${H} L 0 ${yLeft.toFixed(1)}`
        : `L ${(cx + Math.sqrt(Math.max(0, rr * rr - (H - cy) * (H - cy)))).toFixed(1)} ${H}`;
  const path = `M ${xTop.toFixed(1)} 0 L ${W - R} 0 Q ${W} 0 ${W} ${R} L ${W} ${H - R} Q ${W} ${H} ${W - R} ${H} ${leftEdge} A ${rr} ${rr} 0 0 0 ${xTop.toFixed(1)} 0 Z`;
  const mask = `radial-gradient(circle ${rr}px at ${cx}px ${cy}px, transparent ${rr - 0.5}px, #000 ${rr + 0.5}px)`;
  return { path, mask };
}

// ==================== 연결: 캡슐 기계 켜기, 칸 크기 추적 ====================
function useCapsuleMachine() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const waterRef = useRef<HTMLCanvasElement>(null);
  const machineRef = useRef<CapsuleMachine | null>(null);
  const [view, setView] = useState<MachineView>(INITIAL_VIEW);
  const [watchRef, onScreen] = useOnScreen<HTMLDivElement>();

  useEffect(() => {
    const root = rootRef.current;
    const tray = trayRef.current;
    const slot = slotRef.current;
    const water = waterRef.current;
    if (!root || !tray || !slot || !water) return;
    const machine = new CapsuleMachine({ root, tray, slot, water }, setView);
    machineRef.current = machine;
    machine.start();
    return () => {
      machine.stop();
      machineRef.current = null;
    };
  }, []);

  useEffect(() => {
    machineRef.current?.setRunning(onScreen);
  }, [onScreen]);

  return { rootRef, trayRef, slotRef, waterRef, watchRef, machineRef, view };
}

function useElementSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 964, height: 236 });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setSize({ width: node.offsetWidth, height: node.offsetHeight }));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// ==================== 화면 조각: 캡슐 공 ====================
function CapsuleBall({ color, badge = 32, shine = false }: { color: string; badge?: number; shine?: boolean }) {
  return (
    <>
      <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: color }} />
      <span className="absolute inset-x-0 top-[calc(50%-1.5px)] h-[3px] bg-black/[0.12]" />
      {shine && (
        <span className="absolute top-[11px] left-4 h-[9px] w-5 -rotate-[24deg] rounded-full bg-white/50" />
      )}
      <span
        className="absolute top-1/2 left-1/2 flex items-center justify-center rounded-full bg-white font-jua text-[20px] text-ink shadow-[0_0_0_3px_rgba(0,0,0,0.08)]"
        style={{ width: badge, height: badge, margin: `${-badge / 2}px 0 0 ${-badge / 2}px` }}
      >
        ?
      </span>
    </>
  );
}

// ==================== 화면 조각: 칸 안의 자기소개 (타이핑 글 + 스티커) ====================
function TextLines({
  text,
  capsule,
  caretOn,
  showCaret,
}: {
  text: string;
  capsule: Capsule;
  caretOn: boolean;
  showCaret: boolean;
}) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className={cn("block", i > 0 && "mt-3.5")}>
          {emphasize(line, capsule.em).map((part, k) => (
            <span key={k} style={part.strong ? { color: capsule.ink, fontWeight: 800 } : undefined}>
              {part.text}
            </span>
          ))}
          {/* 커서는 지금 쓰는 마지막 줄 끝에만 */}
          {showCaret && i === lines.length - 1 && (
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-[1em] w-0.5 bg-[#0090FF] align-[-3px]"
              style={{ opacity: caretOn ? 1 : 0 }}
            />
          )}
        </span>
      ))}
    </>
  );
}

function SlotStory({ capsule, view, textSize }: { capsule: Capsule; view: MachineView; textSize: number }) {
  const risen = view.phase === "rise" || view.phase === "open";
  const typing = view.typed < capsule.text.length;
  const textClass = "col-start-1 row-start-1 m-0 leading-[1.5] font-semibold tracking-[-0.02em] break-keep";
  // 스티커: 기본 23° 기울어진 상태에서 0.5초마다 33°로 뚝 꺾였다가 돌아온다
  const stickerSwing = Math.floor(view.t / 500) % 2 ? 33 : 23;

  return (
    <>
      <div
        className="relative flex min-w-0 flex-1 items-center justify-center"
        style={{
          opacity: risen ? 1 : 0,
          transform: `translateY(${risen ? 0 : 48}px)`,
          transition: "opacity 0.6s cubic-bezier(.16,1,.3,1), transform 0.9s cubic-bezier(.34,1.56,.64,1)",
        }}
      >
        <div className="grid min-w-0 text-left" style={{ fontSize: textSize }}>
          {/* 다 써졌을 때의 자리를 미리 잡아 두어, 타이핑 중에 칸이 출렁이지 않게 한다 */}
          <p aria-hidden="true" className={cn(textClass, "invisible")}>
            <TextLines text={capsule.text} capsule={capsule} caretOn={false} showCaret={false} />
          </p>
          <p aria-label={`${capsule.label}: ${capsule.text}`} className={textClass}>
            <TextLines
              text={capsule.text.slice(0, view.typed)}
              capsule={capsule}
              caretOn={typing && Math.floor(view.t / 400) % 2 === 0}
              showCaret
            />
          </p>
        </div>
      </div>
      {/* 스티커는 떠오를 때 크게 · 비스듬히 시작해 '탁' 붙는다 */}
      <span
        aria-hidden="true"
        className="absolute top-3 right-3 z-[2] origin-top-right scale-75 tb:top-[18px] tb:right-[22px] tb:scale-100"
      >
        <span
          className="block h-[66px] w-[104px]"
          style={{
            filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.18)) drop-shadow(0 10px 12px rgba(0,0,0,0.22))",
            transform: `scale(${risen ? 1 : 1.35})`,
            opacity: risen ? 1 : 0,
            transition: "transform 0.55s cubic-bezier(.34,1.7,.5,1), opacity 0.2s",
          }}
        >
          <span
            className="flex size-full origin-[50%_60%] items-center justify-center"
            style={{ transform: `rotate(${risen ? stickerSwing : 40}deg)` }}
          >
            <Sticker kind={capsule.sticker} />
          </span>
        </span>
      </span>
    </>
  );
}

// ==================== About Me: 사진 · 자기소개 칸 · 캡슐 뽑기통 ====================
export function AboutMe() {
  const [sectionRef, play] = usePlayOnReach<HTMLElement>(135);
  const { rootRef, trayRef, slotRef, waterRef, watchRef, machineRef, view } = useCapsuleMachine();
  const geometry = GEOMETRY[useViewportSize()];
  const slotSize = useElementSize(slotRef);
  const shape = slotShape(slotSize.width, slotSize.height, geometry);

  const current = view.slot ? capsuleByKey(view.slot) : null;
  const over = view.overSlot;
  const carried = view.drag && !view.drag.inTray ? view.drag : null;

  return (
    <section
      id="about"
      ref={sectionRef}
      data-play={play}
      className="scroll-mt-16 bg-paper pt-24 pb-24 font-suit text-ink tb:pb-32 dt:pb-40"
    >
      <div ref={rootRef} className="relative mx-auto max-w-[1240px] px-4 tb:px-7 dt:px-10">
        <SectionTitle>Welcome!</SectionTitle>

        <div className="relative mt-8 border-t border-black/10 pt-10 tb:mt-12">
          <div className={cn(!geometry.notch && "flex items-center gap-4")}>
            <div
              className={cn(
                "z-[2] box-border rounded-full bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_36px_-20px_rgba(0,0,0,0.25)]",
                geometry.notch ? "absolute top-10 left-0" : "flex-none"
              )}
              style={{
                width: geometry.photo,
                height: geometry.photo,
                opacity: play ? 1 : 0,
                transform: play ? "none" : "scale(0.7) rotate(-12deg)",
                transition: "opacity 0.9s cubic-bezier(.16,1,.3,1) 0.3s, transform 1.1s cubic-bezier(.16,1,.3,1) 0.3s",
              }}
            >
              <PublicImage
                src="/profile/dohyuk.webp"
                alt="김도혁 프로필 사진"
                className="block size-full rounded-full object-cover"
              />
            </div>
            <p
              className="reveal m-0 pt-1 font-jua text-[32px] leading-[1.1]"
              style={
                {
                  marginLeft: geometry.notch ? geometry.photo + 40 : 0,
                  "--ry": "16px",
                  "--rdelay": "0.4s",
                } as CSSProperties
              }
            >
              It&apos;s Me!
            </p>
          </div>

          <div
            ref={slotRef}
            aria-live="polite"
            className="relative box-border flex min-h-[236px] origin-[70%_50%] gap-7 transition-transform duration-500 ease-spring"
            style={{
              margin: `${geometry.notch ? SLOT_TOP - 41 : 16}px 0 0 ${geometry.slotLeft}px`,
              padding: geometry.notch ? `28px 32px 28px ${geometry.slotPadLeft}px` : "72px 20px 24px",
              alignItems: current ? "center" : "stretch",
              transform: `scale(${over ? 1.02 : 1})`,
            }}
          >
            <svg
              aria-hidden="true"
              width="100%"
              height="100%"
              className="pointer-events-none absolute top-0 left-0 overflow-visible"
              style={{
                filter: current
                  ? "drop-shadow(0 1px 1px rgba(0,0,0,0.05)) drop-shadow(0 20px 24px rgba(0,0,0,0.12))"
                  : "none",
              }}
            >
              <path
                d={shape.path}
                fill={current || over ? "#FFFFFF" : "rgba(255,255,255,0.35)"}
                stroke={current ? "rgba(0,0,0,0.06)" : over ? "#0090FF" : "rgba(0,0,0,0.2)"}
                strokeWidth="2"
                strokeDasharray={current ? "none" : "7 6"}
                className="transition-[fill,stroke] duration-[250ms]"
              />
            </svg>

            {current ? (
              // 캡슐이 바뀌면 새로 그려서, 이전 내용 · 스티커가 사라지는 전환 없이 숨은 상태에서 시작한다
              <SlotStory key={current.key} capsule={current} view={view} textSize={geometry.textSize} />
            ) : (
              <div className="relative flex min-h-[176px] flex-1 flex-col items-center justify-center text-center">
                <span
                  aria-hidden="true"
                  className="font-jua text-[64px] leading-none transition-colors duration-[250ms]"
                  style={{ color: over ? "#0090FF" : "rgba(0,0,0,0.22)" }}
                >
                  ?
                </span>
                <span className="mt-3 text-[15px] font-semibold text-ink-2">
                  {over ? "여기에 놓으면 열려요!" : "아래 캡슐을 끌어다 여기에 넣어 보세요!"}
                </span>
              </div>
            )}

            <canvas
              ref={waterRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 size-full"
              style={{ maskImage: shape.mask, WebkitMaskImage: shape.mask }}
            />
          </div>
          <div className="h-2" />
        </div>

        <div ref={watchRef} className="mt-10 tb:mt-14">
          <div
            ref={trayRef}
            aria-label="캡슐 뽑기통"
            className="relative overflow-hidden rounded-[36px] border-2 border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.75),rgba(255,255,255,0.35))] shadow-[inset_0_10px_30px_rgba(0,0,0,0.04),inset_0_-20px_40px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.04)]"
            style={{ height: TRAY_HEIGHT }}
          >
            <span
              aria-hidden="true"
              className="absolute top-[18px] left-10 h-[26px] w-[220px] max-w-[60%] rounded-full bg-white/80 blur-[6px]"
            />
            {view.caps.map((cap) => {
              const data = capsuleByKey(cap.key);
              const hidden = carried?.key === cap.key;
              return (
                <button
                  key={cap.key}
                  type="button"
                  onPointerDown={(event) => {
                    event.preventDefault();
                    machineRef.current?.startDrag(cap.key, event);
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    machineRef.current?.open(cap.key);
                  }}
                  aria-label={`${data.label} 캡슐. 끌어서 위 칸에 넣거나 눌러서 열기`}
                  className="absolute size-[88px] cursor-grab touch-none rounded-full border-0 bg-transparent p-0"
                  style={{
                    left: cap.x - CAPSULE_RADIUS,
                    top: hidden ? -400 : cap.y - CAPSULE_RADIUS,
                    transform: `rotate(${(cap.rot % 360).toFixed(1)}deg)`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 overflow-hidden rounded-full bg-white shadow-[inset_0_-6px_12px_rgba(0,0,0,0.06),0_10px_20px_-10px_rgba(0,0,0,0.35)]"
                  >
                    <CapsuleBall color={data.color} shine />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 눌러서 열면 칸으로 날아가는 캡슐 */}
        {view.fly && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-[21] size-[88px] overflow-hidden rounded-full bg-white shadow-[0_20px_36px_-16px_rgba(0,0,0,0.45)]"
            style={{
              left: view.fly.x - CAPSULE_RADIUS,
              top: view.fly.y - CAPSULE_RADIUS,
              transform: `scale(${view.fly.sx}, ${view.fly.sy})`,
              transition: ["left", "top", "transform"]
                .map((prop) => `${prop} ${view.fly!.dur} ${view.fly!.ease}`)
                .join(", "),
            }}
          >
            <CapsuleBall color={capsuleByKey(view.fly.key).color} />
          </span>
        )}

        {/* 통 밖으로 들고 나온 캡슐 */}
        {carried && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-20 size-24 scale-105 -rotate-[10deg] overflow-hidden rounded-full bg-white shadow-[0_24px_40px_-16px_rgba(0,0,0,0.45)]"
            style={{ left: carried.x - 48, top: carried.y - 48 }}
          >
            <CapsuleBall color={capsuleByKey(carried.key).color} badge={34} />
          </span>
        )}
      </div>
    </section>
  );
}
