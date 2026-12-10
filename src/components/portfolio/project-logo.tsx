import { PublicImage } from "@/components/portfolio/public-image";
import { findLogoTile } from "@/data/projects";
import { cn } from "@/lib/utils";

// 목록 아이콘(48px) 기준으로 잡은 여백을 타일 크기에 맞춰 줄이거나 늘린다
const LIST_ICON_SIZE = 48;

/** 프로젝트 로고 타일. 메인 목록과 같은 바탕색 위에 로고를 올려, 흰색 로고도 흰 화면에서 보인다. */
export function ProjectLogo({ src, size, className }: { src: string; size: number; className?: string }) {
  const tile = findLogoTile(src);
  const pad = ((tile?.pad ?? 3) * size) / LIST_ICON_SIZE;

  return (
    <span
      className={cn("relative block flex-none overflow-hidden shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]", className)}
      style={{ width: size, height: size, background: tile?.bg ?? "#FFFFFF" }}
    >
      <span className="absolute" style={{ inset: pad }}>
        <PublicImage
          src={src}
          alt=""
          className="block size-full object-contain"
          style={{ imageRendering: tile?.pixel ? "pixelated" : "auto" }}
        />
      </span>
    </span>
  );
}
