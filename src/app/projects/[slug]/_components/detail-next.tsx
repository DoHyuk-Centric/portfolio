import Link from "next/link";

import { PublicImage } from "@/components/portfolio/public-image";

/** 다음 프로젝트로 가는 큰 카드. 올리면 살짝 떠오르고 화살표가 밀려 나간다. */
export function DetailNext({ label, href, logo }: { label: string; href: string; logo: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-6 rounded-[32px] bg-white p-6 font-suit text-ink no-underline shadow-card transition-[transform,box-shadow] duration-[350ms] ease-spring hover:-translate-y-1 hover:shadow-card-warm tb:p-8 dt:px-12 dt:py-10"
    >
      <span className="block min-w-0">
        <span className="block text-[14px] font-bold text-clawd-ink">Next Project</span>
        <span className="mt-2.5 flex items-center gap-3.5">
          {logo && <PublicImage src={logo} width={48} height={48} className="block size-12 flex-none rounded-[14px]" />}
          <span className="font-jua text-[40px] leading-none [overflow-wrap:anywhere] tb:text-[48px] dt:text-[64px]">{label}</span>
        </span>
      </span>
      <span
        aria-hidden="true"
        className="text-[40px] transition-[transform,color] duration-[350ms] ease-spring group-hover:translate-x-2 group-hover:text-clawd"
      >
        →
      </span>
    </Link>
  );
}
