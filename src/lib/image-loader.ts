"use client";

import { withBasePath } from "./base-path";

// 정적 export용 next/image loader: 최적화 없이 원본 경로에 basePath만 붙인다.
export default function imageLoader({ src }: { src: string; width: number; quality?: number }) {
  return withBasePath(src);
}
