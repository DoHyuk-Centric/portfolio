// 사이트 푸터 (노란 바탕 위). 메인과 상세가 같이 쓴다.
export function PortfolioFooter() {
  return (
    <footer className="border-t border-black/10 bg-paper font-suit text-[13px] text-ink-2">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-4 tb:px-7 dt:px-10">
        <span>© 2026 DoHyuk Kim · Built with Clawd</span>
        <span className="flex gap-5 whitespace-nowrap">
          <a href="https://github.com/DoHyuk-Centric">GitHub</a>
          <a href="#top">맨 위로 ↑</a>
        </span>
      </div>
    </footer>
  );
}
