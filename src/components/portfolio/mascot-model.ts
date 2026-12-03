// Claude Code 캐릭터(Clawd)를 CSS 3D 면 목록으로 만드는 순수 계산.
// 단위 u = size / 34. 좌표는 몸통 중심 기준 (x 오른쪽 · y 아래 · z 보는 사람 쪽).

export type MascotPose = "idle" | "wave" | "coffee" | "laptop" | "search" | "cheer";
export type MascotMood = "normal" | "happy" | "focus" | "wow";

export type MascotFrame = { t: number; turn: number; tilt: number };

export type MascotFace = {
  w: number;
  h: number;
  transform: string;
  background: string;
  radius?: string;
  border?: string;
  opacity?: number;
};

type Palette = Record<"front" | "top" | "left" | "right" | "back" | "bottom", string>;
type Vec3 = [number, number, number];

const BODY_COLOR = "#D77757";
const EYE_COLOR = "#1F1A17";
const LAPTOP_LID: Palette = {
  front: "linear-gradient(160deg, #3A3A3A, #262626)",
  top: "#4A4A4A",
  left: "#2E2E2E",
  right: "#222222",
  back: "#1E1E1E",
  bottom: "#1A1A1A",
};

// ==================== 준비: 색 (몸통 #D77757 기준 면 음영) ====================
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v: number) =>
    Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  const r = channel((n >> 16) & 255);
  const g = channel((n >> 8) & 255);
  const b = channel(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

function paint(base: string): Palette {
  return {
    front: `linear-gradient(160deg, ${shade(base, 0.12)}, ${base} 55%, ${shade(base, -0.06)})`,
    top: shade(base, 0.28),
    left: shade(base, -0.1),
    right: shade(base, -0.22),
    back: shade(base, -0.3),
    bottom: shade(base, -0.4),
  };
}

// ==================== 그리기 도구: 직육면체(면 6장)와 납작한 면 ====================
function createPen(u: number, offsetY: number) {
  const faces: MascotFace[] = [];
  const place = ([x, y, z]: Vec3) =>
    `translate3d(${(x * u).toFixed(2)}px,${((y + offsetY) * u).toFixed(2)}px,${(z * u).toFixed(2)}px)`;

  const cuboid = (center: Vec3, [w, h, d]: Vec3, colors: Palette, rotateZ = 0) => {
    const base = `${place(center)} rotateZ(${rotateZ}deg) `;
    const face = (fw: number, fh: number, rotate: string, depth: number, background: string) =>
      faces.push({
        w: fw * u,
        h: fh * u,
        transform: `${base}${rotate} translateZ(${(depth * u).toFixed(2)}px)`,
        background,
      });
    face(w, h, "rotateY(0deg)", d / 2, colors.front);
    face(w, h, "rotateY(180deg)", d / 2, colors.back);
    face(d, h, "rotateY(90deg)", w / 2, colors.right);
    face(d, h, "rotateY(-90deg)", w / 2, colors.left);
    face(w, d, "rotateX(90deg)", h / 2, colors.top);
    face(w, d, "rotateX(-90deg)", h / 2, colors.bottom);
  };

  const flat = (
    center: Vec3,
    [w, h]: [number, number],
    background: string,
    extra: { transform?: string; radius?: string; border?: string; opacity?: number } = {}
  ) =>
    faces.push({
      w: w * u,
      h: h * u,
      transform: `${place(center)} ${extra.transform ?? ""}`,
      background,
      radius: extra.radius,
      border: extra.border,
      opacity: extra.opacity,
    });

  return { faces, cuboid, flat };
}

type Pen = ReturnType<typeof createPen>;

// ==================== 계산: 포즈별 팔 각도 ====================
function armAngles(pose: MascotPose, t: number): [number, number] {
  const swing = Math.sin(t / 180);
  if (pose === "wave") return [10, -62 + swing * 20];
  if (pose === "cheer") return [68 + swing * 10, -68 - swing * 10];
  if (pose === "coffee") return [28 + Math.sin(t / 1100) * 3, 62 + Math.max(0, Math.sin(t / 110)) * 8];
  if (pose === "laptop") return [Math.sin(t / 90) * 10 - 14, -Math.sin(t / 90 + 1.4) * 10 + 14];
  if (pose === "search") return [8, -40];
  return [Math.sin(t / 900) * 4, -Math.sin(t / 900) * 4];
}

// 어깨(pivot)에서 팔 길이 방향으로 회전한 팔의 중심
function armCenter(pivot: [number, number], dir: number, angle: number): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [pivot[0] + dir * 1.5 * Math.cos(rad), pivot[1] + dir * 1.5 * Math.sin(rad)];
}

// ==================== 그리기 1: 몸통 · 팔 · 다리 (몸 13×8, 팔 2×2, 다리 1×2) ====================
function drawBody(pen: Pen, pose: MascotPose, t: number) {
  const body = paint(BODY_COLOR);
  const sit = pose === "coffee";
  const walk = pose === "idle" || pose === "wave";
  pen.cuboid([0, 0, 0], [13, 8, 7], body);

  const legXs = [-5, -3, 3, 5];
  if (sit) {
    // 앉으면 다리 4개가 바닥에 붙어 앞으로 삐죽 나온다
    legXs.forEach((x) => pen.cuboid([x, 3.5, 3.4], [1, 1, 2.6], body));
  } else {
    legXs.forEach((x, i) => {
      const step = walk ? Math.sin(t / 120 + i * Math.PI) * 0.35 : 0;
      pen.cuboid([x, 5 + step, 0], [1, 2.2, 1.6], body);
    });
  }

  const [leftAngle, rightAngle] = armAngles(pose, t);
  const left = armCenter([-7, 0.8], -1, leftAngle);
  const right = armCenter([7, 0.8], 1, rightAngle);
  pen.cuboid([left[0], left[1], 0], [3, 1.8, 2.6], body, leftAngle);
  pen.cuboid([right[0], right[1], 0], [3, 1.8, 2.6], body, rightAngle);
}

// ==================== 그리기 2: 앞면에 붙는 눈 (표정 · 깜빡임 · 시선) ====================
function drawEyes(pen: Pen, u: number, mood: MascotMood, blink: boolean, look: number) {
  const z = 3.56;
  [-3.5, 3.5].forEach((x0) => {
    const x = x0 + look * 0.5;
    if (mood === "happy") {
      // 정사각형의 윗변·왼변만 칠해 45° 돌리면 ^ 모양
      const bar = `${(u * 0.55).toFixed(2)}px`;
      const caret = `linear-gradient(${EYE_COLOR},${EYE_COLOR}) top left / 100% ${bar} no-repeat, linear-gradient(${EYE_COLOR},${EYE_COLOR}) top left / ${bar} 100% no-repeat`;
      pen.flat([x, -0.2, z], [1.7, 1.7], caret, { transform: "rotate(45deg)" });
    } else if (mood === "focus") {
      pen.flat([x, -0.4, z], [1.8, 0.5], EYE_COLOR);
    } else if (mood === "wow") {
      pen.flat([x, -1, z], [1.4, blink ? 0.3 : 2.6], EYE_COLOR, { radius: `${(u * 0.2).toFixed(2)}px` });
    } else {
      pen.flat([x, -1, z], [1, blink ? 0.25 : 2], EYE_COLOR);
    }
  });
}

// ==================== 그리기 3: 포즈별 소품 ====================
function drawCoffeeProps(pen: Pen, t: number, onDark: boolean) {
  const mug: Palette = {
    front: "linear-gradient(160deg, #FFFFFF, #ECE6DC)",
    top: "#5B3B2A",
    left: "#E2DBCF",
    right: "#D3CBBE",
    back: "#CFC7BA",
    bottom: "#BDB4A6",
  };
  // 왼팔 끝이 머그 손잡이를 쥐고, 머그 위로 김이 피어오른다
  pen.cuboid([-11.1, -0.2, 0.4], [3.2, 3.6, 3.2], mug);
  pen.cuboid([-9.2, -0.2, 0.4], [0.9, 1.8, 0.9], mug);
  [0, 1, 2, 3].forEach((i) => {
    const phase = (t / 1800 + i / 4) % 1;
    const size = 0.8 + phase * 1.1;
    const x = -11.1 + Math.sin(phase * 7 + i * 1.7) * 0.9;
    const fade = phase < 0.15 ? phase / 0.15 : 1 - (phase - 0.15) / 0.85;
    pen.flat([x, -2.6 - phase * 6.5, 0.4], [size, size], onDark ? "#6E6E6E" : "#C9C9C9", {
      opacity: fade * 0.85,
      radius: "50%",
    });
  });
  // 오른쪽 앞에 노트북: 화면 뒷면이 보는 사람 쪽
  pen.cuboid([4.6, 3.75, 5.4], [10, 0.5, 4], LAPTOP_LID);
  pen.cuboid([4.6, 1.6, 7.35], [10, 4.4, 0.45], LAPTOP_LID);
  pen.flat([4.6, 1.6, 7.6], [1.2, 1.2], BODY_COLOR, { radius: "50%", opacity: 0.9 });
}

function drawLaptopProps(pen: Pen) {
  pen.cuboid([0, 3.2, 6.4], [12, 7, 0.5], LAPTOP_LID);
  pen.cuboid([0, 6.9, 4.4], [13, 0.5, 4.5], LAPTOP_LID);
  pen.flat([0, 3.2, 6.7], [1.6, 1.6], BODY_COLOR, { radius: "50%", opacity: 0.9 });
}

function drawSearchProps(pen: Pen, u: number) {
  const handle: Palette = {
    front: "#3A3A3A",
    top: "#4A4A4A",
    left: "#2E2E2E",
    right: "#222222",
    back: "#1E1E1E",
    bottom: "#1A1A1A",
  };
  pen.cuboid([9.9, -2.6, 0.4], [0.8, 3.4, 0.8], handle, 35);
  pen.flat([12.3, -6.0, 0.4], [4.6, 4.6], "rgba(230,244,254,0.55)", {
    border: `${(u * 0.7).toFixed(2)}px solid #2A2A2A`,
    radius: "50%",
    transform: "rotateY(-18deg)",
  });
}

function drawCheerProps(pen: Pen, t: number) {
  const sparks: [number, number][] = [[-12, -6], [12, -7], [-9, -10], [10, -11], [0, -12]];
  sparks.forEach(([x, y], i) => {
    const size = 0.6 + Math.abs(Math.sin(t / 260 + i)) * 0.9;
    pen.flat([x, y, 1], [size, size], i % 2 ? "#E89A7E" : BODY_COLOR, { transform: "rotate(45deg)" });
  });
}

function drawProps(pen: Pen, u: number, pose: MascotPose, t: number, onDark: boolean) {
  if (pose === "coffee") drawCoffeeProps(pen, t, onDark);
  if (pose === "laptop") drawLaptopProps(pen);
  if (pose === "search") drawSearchProps(pen, u);
  if (pose === "cheer") drawCheerProps(pen, t);
}

// ==================== 출력: 면 목록 · 회전 · 그림자 ====================
export function buildMascot(options: {
  size: number;
  pose: MascotPose;
  mood: MascotMood;
  onDark: boolean;
  frame: MascotFrame;
}) {
  const { size, pose, mood, onDark, frame } = options;
  const { t, turn, tilt } = frame;
  const u = size / 34;
  const sit = pose === "coffee";
  const blink = t % 3400 < 130;

  const pen = createPen(u, sit ? 1.6 : 0);
  drawBody(pen, pose, t);
  drawEyes(pen, u, mood, blink, turn);
  drawProps(pen, u, pose, t, onDark);

  const bob = Math.sin(t / 560) * u * (sit ? 0.18 : 0.45);
  return {
    faces: pen.faces,
    width: size,
    height: Math.round(size * 0.66),
    perspective: Math.round(size * 4),
    originTop: Math.round(size * 0.3),
    bodyTransform: `translateY(${bob.toFixed(2)}px) rotateX(${(-14 - tilt * 8).toFixed(2)}deg) rotateY(${(-22 + turn * 30 + Math.sin(t / 1600) * 5).toFixed(2)}deg)`,
    shadow: {
      top: Math.round(size * 0.3 + (sit ? 6.3 : 6.8) * u),
      width: Math.round(18 * u),
      height: Math.round(3.2 * u),
      alpha: onDark ? 0.5 : 0.16,
      scale: 1 - bob / (u * 12),
    },
  };
}
