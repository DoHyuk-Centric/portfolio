// 퐁당 효과 (캔버스): 캡슐이 칸에 빠질 때 놓은 자리의 수면선 · 감쇠하는 물결 · 물방울 · 거품을 그린다.

const CAPSULE_RADIUS = 44;
const SPLASH_MS = 1700;
const WAVE_SPEED = 0.2;
const WAVE_LENGTH = 22;

type RippleSource = { x: number; y: number; t0: number; amp: number; len: number };
type Droplet = { x: number; y: number; vx: number; vy: number; r: number; live: boolean };
type Bubble = { x: number; y: number; vy: number; r: number; ph: number };

type Splash = {
  ctx: CanvasRenderingContext2D;
  color: string;
  w: number;
  h: number;
  /** 수면선 위의 빠진 자리 */
  px: number;
  py: number;
  sources: RippleSource[];
  droplets: Droplet[];
  bubbles: Bubble[];
};

// ==================== 준비: 캔버스 크기 맞추기, 튀어 오를 물방울 만들기 ====================
function prepareCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function spawnDroplets(px: number, py: number): Droplet[] {
  return Array.from({ length: 9 }, (_, k) => {
    const side = k % 2 ? 1 : -1;
    return {
      x: px + side * (4 + Math.random() * 16),
      y: py - 2,
      vx: side * (0.6 + Math.random() * 2.4),
      vy: -(2.6 + Math.random() * 3.4),
      r: 1.8 + Math.random() * 2.4,
      live: true,
    };
  });
}

// ==================== 그리기 1: 물결 (수면은 비스듬히 보이는 평면이라 납작한 타원) ====================
// 감쇠하는 물결 한 점의 높이: 파면이 퍼져 나가고, 그 뒤로 몇 개의 마루 · 골이 따라오며 점점 잦아든다
function waveAt(r: number, age: number, src: RippleSource) {
  const wave = WAVE_LENGTH * (src.amp < 1 ? 0.7 : 1);
  const front = WAVE_SPEED * age;
  const back = front - wave * src.len;
  if (r > front || r < Math.max(0, back)) return 0;
  const phase = (front - r) / wave;
  const envelope = Math.sin((Math.PI * phase) / src.len); // 파도 묶음의 앞뒤를 부드럽게
  const decay = Math.exp(-age / 650) / Math.sqrt(1 + r / 40); // 시간과 거리에 따라 잦아듦
  return src.amp * envelope * decay * Math.sin(phase * Math.PI * 2);
}

function drawRipples(s: Splash, elapsed: number) {
  s.sources.forEach((src) => {
    const age = elapsed - src.t0;
    if (age < 0) return;
    const front = WAVE_SPEED * age;
    for (let r = Math.max(2, front - WAVE_LENGTH * src.len); r < front; r += 1.6) {
      const a = waveAt(r, age, src);
      if (Math.abs(a) < 0.03) continue;
      s.ctx.beginPath();
      s.ctx.ellipse(src.x, src.y, r, r * 0.28, 0, 0, Math.PI * 2);
      // 마루는 빛을 받아 하얗게, 골은 물빛 그림자로
      s.ctx.strokeStyle =
        a > 0
          ? `rgba(255,255,255,${Math.min(0.95, a).toFixed(3)})`
          : `rgba(20,40,60,${Math.min(0.16, -a * 0.16).toFixed(3)})`;
      s.ctx.lineWidth = 1.8;
      s.ctx.stroke();
    }
  });
}

// ==================== 그리기 2: 가라앉는 캡슐 (수면 위는 또렷하게, 아래는 흐리고 일렁이게) ====================
function drawCapsule(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, color: string) {
  const R = CAPSULE_RADIUS;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(-R, -1.5, R * 2, 3);
  ctx.beginPath();
  ctx.ellipse(-R * 0.45, -R * 0.6, 10, 4.5, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

// 0.85초 동안 점점 느려지며 수면 아래로 잠긴다. 캡슐의 현재 세로 위치를 돌려준다.
function drawSinkingCapsule(s: Splash, elapsed: number, fade: number) {
  const { ctx } = s;
  const k = Math.min(1, elapsed / 850);
  const ease = 1 - Math.pow(1 - k, 2.2);
  const cy = s.py - 36 + ease * 110;
  const rot = -0.14 * ease;
  const sway = Math.sin(elapsed / 70) * 2 * (1 - k);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, s.w, s.py);
  ctx.clip();
  drawCapsule(ctx, s.px, cy, rot, s.color);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, s.py, s.w, s.h - s.py);
  ctx.clip();
  ctx.globalAlpha = fade * 0.32 * (1 - k * 0.7);
  drawCapsule(ctx, s.px + sway, cy + 3, rot, s.color);
  ctx.restore();
  ctx.globalAlpha = fade;

  return { sunk: k, cy };
}

// ==================== 그리기 3: 수면선 반짝임과 옅은 경계선 ====================
function drawSurface(s: Splash, elapsed: number) {
  const { ctx, px, py } = s;
  // 빠진 자리에서 좌우로 번지다 사라지는 반짝임
  const glint = Math.max(0, 1 - elapsed / 700);
  if (glint > 0) {
    const gw = 40 + elapsed * 0.18;
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, gw);
    gradient.addColorStop(0, `rgba(255,255,255,${(0.9 * glint).toFixed(3)})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, 0.12);
    ctx.translate(-px, -py);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(px, py, gw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 투명한 물의 수면 경계: 아주 옅은 선이 잠깐 보였다 사라진다
  const edge = Math.max(0, 1 - elapsed / 1100);
  if (edge > 0) {
    const ew = 70 + elapsed * 0.22;
    const line = ctx.createLinearGradient(px - ew, 0, px + ew, 0);
    line.addColorStop(0, "rgba(20,40,60,0)");
    line.addColorStop(0.5, `rgba(20,40,60,${(0.14 * edge).toFixed(3)})`);
    line.addColorStop(1, "rgba(20,40,60,0)");
    ctx.fillStyle = line;
    ctx.fillRect(px - ew, py + 1, ew * 2, 1.2);
  }
}

// ==================== 그리기 4: 거품 (잠긴 캡슐에서 흔들리며 올라와 수면선에서 사라짐) ====================
function drawBubbles(s: Splash, sunk: number, cy: number) {
  const { ctx } = s;
  if (sunk < 0.95 && Math.random() < 0.5) {
    s.bubbles.push({
      x: s.px + (Math.random() - 0.5) * 44,
      y: Math.max(s.py + 8, cy),
      vy: -(0.6 + Math.random()),
      r: 1.2 + Math.random() * 2.4,
      ph: Math.random() * 6,
    });
  }
  s.bubbles.forEach((b) => {
    b.y += b.vy;
    b.x += Math.sin(b.ph + b.y / 8) * 0.35;
  });
  s.bubbles = s.bubbles.filter((b) => b.y > s.py + 1);
  s.bubbles.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

// ==================== 그리기 5: 물방울 (포물선으로 튀었다가 떨어진 자리에 작은 물결) ====================
function drawDroplets(s: Splash, elapsed: number) {
  const { ctx } = s;
  s.droplets.forEach((d) => {
    if (!d.live) return;
    d.vy += 0.32;
    d.x += d.vx;
    d.y += d.vy;
    if (d.vy > 0 && d.y >= s.py) {
      d.live = false;
      s.sources.push({ x: d.x, y: s.py, t0: elapsed, amp: 0.45, len: 2 });
      return;
    }
    const speed = Math.hypot(d.vx, d.vy) || 1;
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.vy, d.vx));
    ctx.beginPath();
    ctx.ellipse(0, 0, d.r * (1 + speed * 0.07), d.r, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,40,60,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });
}

// ==================== 진입: 한 번의 퐁당을 1.7초 동안 재생 ====================
/** 캔버스(w × h) 위 (px, py) 수면에 캡슐이 빠지는 효과를 재생한다. 중간에 멈추는 함수를 돌려준다. */
export function playSplash(
  canvas: HTMLCanvasElement,
  options: { color: string; w: number; h: number; px: number; py: number }
) {
  const ctx = prepareCanvas(canvas, options.w, options.h);
  if (!ctx) return () => {};

  const splash: Splash = {
    ctx,
    ...options,
    // 물결 근원: 캡슐이 빠진 자리(크게) + 물방울이 떨어진 자리(작게, 나중에 추가)
    sources: [{ x: options.px, y: options.py, t0: 0, amp: 1, len: 4 }],
    droplets: spawnDroplets(options.px, options.py),
    bubbles: [],
  };

  let raf = 0;
  let startedAt: number | null = null;
  const draw = (t: number) => {
    if (startedAt == null) startedAt = t;
    const elapsed = t - startedAt;
    ctx.clearRect(0, 0, splash.w, splash.h);
    if (elapsed >= SPLASH_MS) return;

    const fade = elapsed > 1200 ? Math.max(0, 1 - (elapsed - 1200) / 500) : 1;
    ctx.globalAlpha = fade;
    drawRipples(splash, elapsed);
    const { sunk, cy } = drawSinkingCapsule(splash, elapsed, fade);
    drawSurface(splash, elapsed);
    drawBubbles(splash, sunk, cy);
    drawDroplets(splash, elapsed);
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, splash.w, splash.h);
  };
}
