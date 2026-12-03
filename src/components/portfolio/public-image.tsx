import type { ComponentProps } from "react";

import { withBasePath } from "@/lib/base-path";

/**
 * public 폴더 이미지를 그대로 그린다 (정적 export라 최적화 서버가 없다).
 * 폭 100% · 높이 auto처럼 원본 크기를 몰라도 되는 자리에 쓰려고 next/image 대신 img를 쓴다.
 */
export function PublicImage({ src, alt, ...rest }: ComponentProps<"img"> & { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={withBasePath(src)} alt={alt ?? ""} {...rest} />;
}
