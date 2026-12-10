import { readFile } from "node:fs/promises";
import path from "node:path";

const DIAGRAM_DIR = path.join(process.cwd(), "src", "data", "project-diagrams");

// 인계서 다이어그램은 모두 이 폭으로 그려져 있다
const CANVAS_WIDTH = 1160;
const CANVAS_OPEN = new RegExp(
  `<div style="position: relative; width: ${CANVAS_WIDTH}px; height: (\\d+)px; margin: 0 auto">`
);

/**
 * 디자인 인계서의 다이어그램 마크업(전체 아키텍처 · 흐름도)을 빌드 때 읽는다.
 * 코드 글꼴 이름을 앱 글꼴 변수로 바꾸고, 카드 폭에 맞춰 줄어들게 해서 가로 스크롤이 생기지 않게 한다.
 */
export async function readProjectDiagram(slug: string, kind: "arch" | "flow") {
  return readDiagramFile(`${slug}-${kind}`);
}

/** 노트 한 항목에 붙이는 그림(기능 하나의 구조)을 읽는다. name은 확장자를 뺀 파일 이름 */
export async function readNoteDiagram(name: string) {
  return readDiagramFile(name);
}

async function readDiagramFile(name: string) {
  const html = await readFile(path.join(DIAGRAM_DIR, `${name}.html`), "utf8");
  return fitToCardWidth(swapToAppCodeFont(html));
}

// ==================== 변환: 글꼴 이름 바꾸기 · 카드 폭에 맞춰 줄이기 ====================
function swapToAppCodeFont(html: string) {
  return html.replace(/'?JetBrains Mono'?/g, "var(--font-jetbrains-face)");
}

/**
 * 고정 폭 그림을 통째로 축소한다. 바깥 상자를 컨테이너로 삼아(100cqw = 카드 안쪽 폭)
 * 틀의 높이는 비율대로 줄이고, 그림은 같은 비율로 scale한다. 카드가 그림보다 넓으면 원래 크기 그대로다.
 */
function fitToCardWidth(html: string) {
  const height = Number(html.match(CANVAS_OPEN)?.[1]);
  if (!height) return html;

  // 길이 ÷ 길이는 calc로 못 나눠서, tan(atan2(a, b))로 단위 없는 비율(a / b)을 얻는다
  const scale = `min(1, tan(atan2(100cqw, ${CANVAS_WIDTH}px)))`;
  const frame = `<div style="width: min(100%, ${CANVAS_WIDTH}px); height: min(${height}px, calc(100cqw * ${height} / ${CANVAS_WIDTH})); margin: 0 auto; overflow: hidden">`;
  const canvas = `<div style="position: relative; width: ${CANVAS_WIDTH}px; height: ${height}px; transform-origin: 0 0; transform: scale(${scale})">`;

  return html.replace("overflow-x: auto", "container-type: inline-size").replace(CANVAS_OPEN, frame + canvas) + "</div>";
}
