// GitHub Pages(`/<리포명>` 하위 경로)에서 public 폴더 파일 경로에 basePath를 붙인다.
// next/link와 next/image(custom loader)는 자동 처리되므로, <video>나 metadata 아이콘처럼
// 문자열 경로를 그대로 쓰는 곳에서만 사용한다.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: string) {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}
