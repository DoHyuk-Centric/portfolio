import Link from "next/link";

/** 근거 프로젝트로 가는 작은 알약 링크 (파란 점 + 이름) */
export function ProjectChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#F0F0F0] px-3 text-[13px] font-semibold whitespace-nowrap text-ink transition-colors duration-200 hover:bg-[#E8E8E8]"
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#0090FF]" />
      {label}
    </Link>
  );
}
