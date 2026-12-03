import { readFile } from "node:fs/promises";
import path from "node:path";

const DIAGRAM_DIR = path.join(process.cwd(), "src", "data", "project-diagrams");

/**
 * 디자인 인계서의 다이어그램 마크업(전체 아키텍처 · 흐름도)을 빌드 때 읽는다.
 * 마크업 안의 코드 글꼴 이름만 앱이 싣는 글꼴 변수로 바꾼다.
 */
export async function readProjectDiagram(slug: string, kind: "arch" | "flow") {
  const html = await readFile(path.join(DIAGRAM_DIR, `${slug}-${kind}.html`), "utf8");
  return html.replace(/'?JetBrains Mono'?/g, "var(--font-jetbrains-face)");
}
