import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages 정적 배포용. `next build`가 `out/`에 HTML/CSS/JS를 생성한다.
  output: "export",
  // 커스텀 도메인 없이 배포하면 `/<리포명>` 하위 경로가 된다. 워크플로우가 값을 넣어 주고,
  // 로컬 개발에서는 비어 있다. (public 이미지·영상 경로는 src/lib/base-path.ts가 처리)
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  images: {
    // 정적 export에서는 이미지 최적화 서버를 쓸 수 없으므로, 원본 파일 경로에 basePath만 붙인다.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
};

export default nextConfig;
