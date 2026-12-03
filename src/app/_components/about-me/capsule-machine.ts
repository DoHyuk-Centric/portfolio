import { prefersReducedMotion } from "@/lib/motion";

import { CAPSULES, capsuleByKey } from "./capsules";
import { playSplash } from "./water-splash";

// 캡슐 뽑기 기계: 뽑기통 안 캡슐의 물리(중력 · 벽 반동 · 충돌), 드래그, 칸에 넣는 흐름을 맡는다.
// 화면(React)은 onChange로 받은 view만 그리고, 포인터 입력을 이 기계에 넘긴다.

export const CAPSULE_RADIUS = 44;
export const TRAY_HEIGHT = 300;
const STEP_MS = 1000 / 60;

type Body = { key: string; x: number; y: number; vx: number; vy: number; rot: number; held?: boolean };
type Point = { x: number; y: number };
type PointerLike = { clientX: number; clientY: number };

export type FlyingCapsule = { key: string; x: number; y: number; sx: number; sy: number; dur: string; ease: string };

export type MachineView = {
  caps: { key: string; x: number; y: number; rot: number }[];
  /** 칸에 들어 있는 캡슐 key (없으면 빈 문자열) */
  slot: string;
  /** 지금까지 타이핑된 글자 수 */
  typed: number;
  drag: { key: string; inTray: boolean; x: number; y: number } | null;
  overSlot: boolean;
  fly: FlyingCapsule | null;
  /** plop 빠지는 중 → rise 내용이 떠오름 → open 타이핑 시작 */
  phase: "idle" | "plop" | "rise" | "open";
  /** 커서 깜빡임 · 스티커 흔들림용 시계 (ms) */
  t: number;
};

export type MachineElements = {
  root: HTMLElement;
  tray: HTMLElement;
  slot: HTMLElement;
  water: HTMLCanvasElement;
};

export const INITIAL_VIEW: MachineView = {
  caps: [],
  slot: "",
  typed: 0,
  drag: null,
  overSlot: false,
  fly: null,
  phase: "idle",
  t: 0,
};

export class CapsuleMachine {
  private view: MachineView = INITIAL_VIEW;
  private caps: Body[] = [];
  private drag: { key: string; sx: number; sy: number; moved: boolean; samples: (Point & { t: number })[] } | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private typeTimer: ReturnType<typeof setInterval> | undefined;
  private raf = 0;
  private lastFrame: number | null = null;
  private stepDebt = 0;
  private running = false;
  private reduce = false;
  private stopSplash: (() => void) | null = null;

  constructor(
    private els: MachineElements,
    private onChange: (view: MachineView) => void
  ) {}

  // ==================== 연결: 뽑기통에 캡슐 뿌리기, 물리 루프, 드래그 감시 ====================
  start() {
    this.reduce = prefersReducedMotion();
    const width = this.els.tray.clientWidth;
    this.caps = CAPSULES.map((capsule, i) => ({
      ...this.spawn(capsule.key, (width * (i + 0.5)) / CAPSULES.length, TRAY_HEIGHT - CAPSULE_RADIUS),
      rot: (i * 47) % 360,
    }));
    this.emit({});
    window.addEventListener("pointermove", this.moveDrag);
    window.addEventListener("pointerup", this.endDrag);
    window.addEventListener("pointercancel", this.endDrag);
  }

  stop() {
    this.setRunning(false);
    clearInterval(this.typeTimer);
    this.timers.forEach(clearTimeout);
    this.stopSplash?.();
    window.removeEventListener("pointermove", this.moveDrag);
    window.removeEventListener("pointerup", this.endDrag);
    window.removeEventListener("pointercancel", this.endDrag);
  }

  /** 화면 밖에 있을 때는 물리 루프를 쉰다 */
  setRunning(running: boolean) {
    if (running === this.running) return;
    this.running = running;
    cancelAnimationFrame(this.raf);
    this.lastFrame = null;
    if (running) this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (t: number) => {
    const elapsed = this.lastFrame == null ? STEP_MS : Math.min(50, t - this.lastFrame);
    this.lastFrame = t;
    // 화면 주사율과 무관하게 초당 60번 같은 속도로 적분한다
    this.stepDebt += elapsed;
    while (this.stepDebt >= STEP_MS) {
      this.stepPhysics();
      this.stepDebt -= STEP_MS;
    }
    this.emit({ t });
    this.raf = requestAnimationFrame(this.loop);
  };

  private emit(patch: Partial<MachineView>) {
    this.view = {
      ...this.view,
      ...patch,
      caps: this.caps.map(({ key, x, y, rot }) => ({ key, x, y, rot })),
    };
    this.onChange(this.view);
  }

  private spawn(key: string, x: number, y: number): Body {
    return { key, x, y, vx: 0, vy: 0, rot: Math.random() * 360 };
  }

  private find(key: string) {
    return this.caps.find((cap) => cap.key === key);
  }

  // ==================== 물리: 중력 · 벽 반동 · 캡슐끼리 충돌(작용 반작용) ====================
  private stepPhysics() {
    if (this.reduce) return;
    const W = this.els.tray.clientWidth;
    const H = TRAY_HEIGHT;
    const R = CAPSULE_RADIUS;
    this.caps.forEach((c) => {
      if (c.held) return; // 손에 잡힌 캡슐은 포인터를 따라간다 (물리 적분 제외)
      c.vy += 0.5;
      c.vx *= 0.998;
      c.x += c.vx;
      c.y += c.vy;
      if (c.x < R) {
        c.x = R;
        c.vx = Math.abs(c.vx) * 0.6;
      }
      if (c.x > W - R) {
        c.x = W - R;
        c.vx = -Math.abs(c.vx) * 0.6;
      }
      if (c.y < R) {
        c.y = R;
        c.vy = Math.abs(c.vy) * 0.6;
      }
      if (c.y > H - R) {
        c.y = H - R;
        // 세게 떨어지면 조금 튀고, 약하면 그대로 멈춘다 (가만히 있을 때 떨리지 않게)
        c.vy = Math.abs(c.vy) > 3 ? -Math.abs(c.vy) * 0.35 : 0;
        c.vx *= 0.97;
        if (Math.abs(c.vx) < 0.05) c.vx = 0;
      }
      c.rot += (c.vx / R) * (180 / Math.PI);
    });
    this.collide();
  }

  // 같은 질량끼리 부딪히면 서로 밀어내고 속도를 나눠 갖는다. 잡힌 캡슐은 무한 질량처럼 밀기만 한다
  private collide() {
    const R = CAPSULE_RADIUS;
    const E = 0.8;
    const caps = this.caps;
    for (let i = 0; i < caps.length; i++) {
      for (let j = i + 1; j < caps.length; j++) {
        const a = caps[i];
        const b = caps[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d >= R * 2) continue;
        const nx = dx / d;
        const ny = dy / d;
        const overlap = R * 2 - d;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (a.held || b.held) {
          const free = a.held ? b : a;
          const sign = a.held ? 1 : -1;
          free.x += sign * nx * overlap;
          free.y += sign * ny * overlap;
          if (rel < 0) {
            const k = (1 + E) * rel;
            free.vx -= sign * k * nx;
            free.vy -= sign * k * ny;
          }
          continue;
        }
        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        if (rel < 0) {
          const k = ((1 + E) * rel) / 2;
          a.vx += k * nx;
          a.vy += k * ny;
          b.vx -= k * nx;
          b.vy -= k * ny;
        }
      }
    }
  }

  // ==================== 좌표: 포인터 · 캡슐 위치를 섹션 · 뽑기통 · 칸 기준으로 ====================
  private toRoot(e: PointerLike): Point {
    const r = this.els.root.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private isOverSlot(e: PointerLike) {
    const r = this.els.slot.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }

  private trayPoint(e: PointerLike) {
    const r = this.els.tray.getBoundingClientRect();
    return {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      w: r.width,
      inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 40 && e.clientY <= r.bottom,
    };
  }

  private slotPoint(e: PointerLike): Point {
    const r = this.els.slot.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private capsuleInRoot(c: Body | undefined): Point | null {
    if (!c) return null;
    const tray = this.els.tray.getBoundingClientRect();
    const root = this.els.root.getBoundingClientRect();
    return { x: tray.left - root.left + c.x, y: tray.top - root.top + c.y };
  }

  private slotCenter() {
    const slot = this.els.slot.getBoundingClientRect();
    const root = this.els.root.getBoundingClientRect();
    return {
      x: slot.left - root.left + slot.width / 2,
      y: slot.top - root.top + slot.height / 2,
      w: slot.width,
      h: slot.height,
      top: slot.top - root.top,
    };
  }

  // 최근 포인터 기록으로 던지는 속도(프레임당 px)를 구한다
  private pointerVelocity() {
    const list = this.drag ? this.drag.samples : [];
    if (list.length < 2) return { vx: 0, vy: 0 };
    const a = list[0];
    const b = list[list.length - 1];
    const dt = Math.max(1, b.t - a.t);
    const clamp = (v: number) => Math.max(-38, Math.min(38, v));
    return { vx: clamp(((b.x - a.x) / dt) * 16), vy: clamp(((b.y - a.y) / dt) * 16) };
  }

  // ==================== 드래그: 잡기 → 통 안에서는 직접 밀고, 통 밖에서는 들고 가기 → 놓으면 던지기 ====================
  startDrag(key: string, e: PointerLike) {
    this.drag = {
      key,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
    };
    const c = this.find(key);
    if (c) {
      c.held = true;
      c.vx = 0;
      c.vy = 0;
    }
    this.emit({ drag: { key, inTray: true, ...this.toRoot(e) } });
  }

  private moveDrag = (e: PointerEvent) => {
    const drag = this.drag;
    if (!drag) return;
    const now = performance.now();
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
    drag.samples.push({ x: e.clientX, y: e.clientY, t: now });
    while (drag.samples.length > 2 && now - drag.samples[0].t > 90) drag.samples.shift();

    const tp = this.trayPoint(e);
    const c = this.find(drag.key);
    if (c && tp.inside) {
      // 통 안: 캡슐이 포인터를 따라가며 다른 캡슐을 밀어낸다
      const v = this.pointerVelocity();
      c.x = Math.min(Math.max(tp.x, CAPSULE_RADIUS), tp.w - CAPSULE_RADIUS);
      c.y = Math.min(Math.max(tp.y, CAPSULE_RADIUS), TRAY_HEIGHT - CAPSULE_RADIUS);
      c.vx = v.vx;
      c.vy = v.vy;
    }
    this.emit({ drag: { key: drag.key, inTray: tp.inside, ...this.toRoot(e) }, overSlot: this.isOverSlot(e) });
  };

  private endDrag = (e: PointerEvent) => {
    if (!this.drag) return;
    const { key, moved } = this.drag;
    const v = this.pointerVelocity();
    this.drag = null;
    const c = this.find(key);
    if (c) c.held = false;

    if (!moved || this.isOverSlot(e)) {
      // 끌어다 칸 위에 놓았으면 놓은 자리(칸 기준 좌표)에서 바로 빠진다. 누르기만 했으면 날아간다.
      const from = moved ? this.toRoot(e) : this.capsuleInRoot(c);
      this.insert(key, from, moved ? this.slotPoint(e) : null);
      return;
    }

    const tp = this.trayPoint(e);
    if (c) {
      if (!tp.inside) {
        // 통 밖에서 놓으면 놓은 가로 위치의 통 위쪽에서 다시 떨어진다
        c.x = Math.min(Math.max(tp.x, CAPSULE_RADIUS), tp.w - CAPSULE_RADIUS);
        c.y = CAPSULE_RADIUS;
      }
      // 놓는 순간의 손 속도를 그대로 실어 던진다
      c.vx = v.vx;
      c.vy = v.vy;
    }
    this.emit({ drag: null, overSlot: false });
  };

  /** 키보드로 캡슐 열기 (Enter · Space) */
  open(key: string) {
    this.insert(key, this.capsuleInRoot(this.find(key)), null);
  }

  // ==================== 처리: 캡슐을 칸에 넣기 (날아가기 → 퐁당 → 내용 떠오름 → 타이핑) ====================
  private later(fn: () => void, ms: number) {
    this.timers.push(setTimeout(fn, ms));
  }

  private insert(key: string, from: Point | null, drop: Point | null) {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    clearInterval(this.typeTimer);
    this.caps = this.caps.filter((c) => c.key !== key);
    this.emit({ drag: null, overSlot: false });

    const to = this.slotCenter();
    if (drop || this.reduce || !from) {
      this.plop(key, drop);
      return;
    }
    // 누른 경우: 칸 위로 떠올랐다가 칸 가운데로 퐁 떨어진다
    this.emit({ fly: { key, x: from.x, y: from.y, sx: 1, sy: 1, dur: "0s", ease: "linear" } });
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        this.emit({
          fly: { key, x: to.x, y: to.top - 56, sx: 1, sy: 1, dur: "0.4s", ease: "cubic-bezier(.3,.7,.4,1)" },
        })
      )
    );
    this.later(
      () =>
        this.emit({
          fly: { key, x: to.x, y: to.y - 44, sx: 0.94, sy: 1.08, dur: "0.24s", ease: "cubic-bezier(.55,0,1,.45)" },
        }),
      420
    );
    this.later(() => this.plop(key, null), 660);
  }

  private plop(key: string, drop: Point | null) {
    const { w, h } = this.slotCenter();
    const prev = this.view.slot;
    // 칸에 있던 캡슐은 뽑기통 위에서 다시 떨어진다
    if (prev && prev !== key) {
      const trayWidth = this.els.tray.clientWidth;
      const x = CAPSULE_RADIUS + Math.random() * Math.max(0, trayWidth - CAPSULE_RADIUS * 2);
      this.caps.push(this.spawn(prev, x, CAPSULE_RADIUS));
    }
    // 끌어다 놓은 경우 캡슐 중심이 손 위치에 있으므로, 수면은 캡슐 바닥 바로 아래(손 + 40px)
    const px = Math.min(Math.max(drop ? drop.x : w / 2, 60), w - 60);
    const py = Math.min(Math.max(drop ? drop.y + 40 : h / 2, 70), h - 40);
    this.emit({ fly: null, slot: key, typed: 0, phase: "plop" });

    if (!this.reduce) {
      this.stopSplash?.();
      this.stopSplash = playSplash(this.els.water, { color: capsuleByKey(key).color, w, h, px, py });
    }
    // 다 잠기고 물이 빠질 즈음 내용이 떠오른다
    this.later(() => this.emit({ phase: "rise" }), this.reduce ? 0 : 900);
    this.later(() => this.emit({ phase: "open" }), this.reduce ? 0 : 1260);
    this.later(() => this.typeText(key), this.reduce ? 0 : 1440);
  }

  private typeText(key: string) {
    clearInterval(this.typeTimer);
    const full = capsuleByKey(key).text.length;
    if (this.reduce) {
      this.emit({ typed: full });
      return;
    }
    this.typeTimer = setInterval(() => {
      const next = this.view.typed + 1;
      this.emit({ typed: next });
      if (next >= full) clearInterval(this.typeTimer);
    }, 32);
  }
}
