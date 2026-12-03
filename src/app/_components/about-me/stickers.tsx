import type { StickerKind } from "./capsules";

// 자기소개 칸 오른쪽 위에 '탁' 붙는 스티커 그림 6종 (흰 테두리 + 그림)

function Barbell() {
  return (
    <svg width="104" height="66" viewBox="0 0 132 84">
      <defs>
        <linearGradient id="bb-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E4E4E4" />
          <stop offset="0.5" stopColor="#9A9A9A" />
          <stop offset="1" stopColor="#5E5E5E" />
        </linearGradient>
        <linearGradient id="bb-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4A4A4A" />
          <stop offset="0.55" stopColor="#232323" />
          <stop offset="1" stopColor="#111111" />
        </linearGradient>
        <linearGradient id="bb-plate-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B9EFF" />
          <stop offset="1" stopColor="#0D74CE" />
        </linearGradient>
      </defs>
      <g stroke="#FFFFFF" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" fill="#FFFFFF">
        <rect x="6" y="38" width="120" height="8" rx="4" />
        <rect x="14" y="16" width="14" height="52" rx="5" />
        <rect x="29" y="22" width="11" height="40" rx="4" />
        <rect x="41" y="34" width="6" height="16" rx="2" />
        <rect x="104" y="16" width="14" height="52" rx="5" />
        <rect x="92" y="22" width="11" height="40" rx="4" />
        <rect x="85" y="34" width="6" height="16" rx="2" />
      </g>
      <rect x="6" y="38" width="120" height="8" rx="4" fill="url(#bb-bar)" />
      <rect x="14" y="16" width="14" height="52" rx="5" fill="url(#bb-plate)" />
      <rect x="29" y="22" width="11" height="40" rx="4" fill="url(#bb-plate-b)" />
      <rect x="41" y="34" width="6" height="16" rx="2" fill="#7B7B7B" />
      <rect x="104" y="16" width="14" height="52" rx="5" fill="url(#bb-plate)" />
      <rect x="92" y="22" width="11" height="40" rx="4" fill="url(#bb-plate-b)" />
      <rect x="85" y="34" width="6" height="16" rx="2" fill="#7B7B7B" />
      <rect x="16" y="19" width="3" height="44" rx="1.5" fill="rgba(255,255,255,0.28)" />
      <rect x="106" y="19" width="3" height="44" rx="1.5" fill="rgba(255,255,255,0.28)" />
      <rect x="30.5" y="25" width="2.5" height="32" rx="1.2" fill="rgba(255,255,255,0.4)" />
      <rect x="93.5" y="25" width="2.5" height="32" rx="1.2" fill="rgba(255,255,255,0.4)" />
    </svg>
  );
}

function IcedCoffee() {
  return (
    <svg width="104" height="78" viewBox="0 0 120 90">
      <defs>
        <linearGradient id="st-cof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A5A36" />
          <stop offset="1" stopColor="#3E2414" />
        </linearGradient>
      </defs>
      <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round">
        <path d="M38 22 h44 l-5 62 h-34 z" />
        <rect x="33" y="14" width="54" height="11" rx="4" />
        <rect x="62" y="0" width="7" height="24" rx="3" transform="rotate(14 65 12)" />
      </g>
      <rect x="62" y="0" width="7" height="24" rx="3" fill="#2F9E58" transform="rotate(14 65 12)" />
      <path d="M38 22 h44 l-5 62 h-34 z" fill="rgba(240,246,250,0.95)" stroke="#D9D9D9" strokeWidth="1.5" />
      <path d="M40.5 38 h39 l-3.6 44 h-31.8 z" fill="url(#st-cof)" />
      <rect x="44" y="42" width="13" height="12" rx="3" fill="rgba(255,255,255,0.55)" transform="rotate(-12 50 48)" />
      <rect x="60" y="48" width="12" height="11" rx="3" fill="rgba(255,255,255,0.45)" transform="rotate(16 66 53)" />
      <rect x="48" y="60" width="11" height="10" rx="3" fill="rgba(255,255,255,0.35)" transform="rotate(8 53 65)" />
      <rect x="33" y="14" width="54" height="11" rx="4" fill="#F4F4F4" stroke="#D9D9D9" strokeWidth="1.5" />
      <rect x="42" y="28" width="4" height="50" rx="2" fill="rgba(255,255,255,0.7)" />
    </svg>
  );
}

function Piano() {
  const whiteKeys = [14.0, 27.3, 40.6, 53.9, 67.2, 80.5, 93.8];
  const blackKeys = [22.2, 35.5, 62.1, 75.4, 88.7];
  return (
    <svg width="104" height="78" viewBox="0 0 120 90">
      <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round">
        <rect x="8" y="22" width="104" height="56" rx="9" />
        <path d="M92 4 v20" fill="none" />
        <circle cx="86" cy="24" r="6" />
      </g>
      <rect x="8" y="22" width="104" height="56" rx="9" fill="#202020" />
      <g fill="#FFFFFF">
        {whiteKeys.map((x) => (
          <rect key={x} x={x} y="28" width="12.2" height="44" rx="2" />
        ))}
      </g>
      <g fill="#111111">
        {blackKeys.map((x) => (
          <rect key={x} x={x} y="28" width="8" height="26" rx="1.5" />
        ))}
      </g>
      <path d="M92 6 v18" stroke="#D77757" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 6 q8 2 10 8" fill="none" stroke="#D77757" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="87" cy="24" rx="6" ry="4.6" fill="#D77757" transform="rotate(-20 87 24)" />
    </svg>
  );
}

function MbtiBubble() {
  return (
    <svg width="104" height="78" viewBox="0 0 120 90">
      <defs>
        <linearGradient id="st-bub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8EC8F6" />
          <stop offset="1" stopColor="#0090FF" />
        </linearGradient>
      </defs>
      <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round">
        <rect x="8" y="10" width="104" height="58" rx="24" />
        <path d="M30 64 l-6 18 l22 -14 z" />
      </g>
      <path d="M30 62 l-6 20 l22 -16 z" fill="#0D74CE" />
      <rect x="8" y="10" width="104" height="58" rx="24" fill="url(#st-bub)" />
      <rect x="18" y="16" width="50" height="8" rx="4" fill="rgba(255,255,255,0.35)" />
      <text
        x="60"
        y="51"
        textAnchor="middle"
        fontFamily="var(--font-suit-face), 'Arial Black', sans-serif"
        fontSize="28"
        fontWeight="800"
        fill="#FFFFFF"
        letterSpacing="1"
      >
        ENTJ
      </text>
    </svg>
  );
}

function Basketball() {
  return (
    <svg width="104" height="78" viewBox="0 0 120 90">
      <defs>
        <radialGradient id="st-ball" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#FFB46B" />
          <stop offset="0.6" stopColor="#F07A26" />
          <stop offset="1" stopColor="#C4541A" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="45" r="39" fill="#FFFFFF" />
      <circle cx="60" cy="45" r="34" fill="url(#st-ball)" />
      <g fill="none" stroke="#3A1E0A" strokeWidth="2.6" strokeLinecap="round">
        <path d="M60 11 V79" />
        <path d="M26 45 H94" />
        <path d="M36 21 Q 50 45 36 69" />
        <path d="M84 21 Q 70 45 84 69" />
      </g>
      <ellipse cx="47" cy="27" rx="9" ry="5" fill="rgba(255,255,255,0.35)" transform="rotate(-30 47 27)" />
    </svg>
  );
}

function Sun() {
  const rays =
    "M90.0 45.0 L100.0 45.0 M84.3 62.6 L92.4 68.5 M69.3 73.5 L72.4 83.0 M50.7 73.5 L47.6 83.0 M35.7 62.6 L27.6 68.5 M30.0 45.0 L20.0 45.0 M35.7 27.4 L27.6 21.5 M50.7 16.5 L47.6 7.0 M69.3 16.5 L72.4 7.0 M84.3 27.4 L92.4 21.5";
  return (
    <svg width="104" height="78" viewBox="0 0 120 90">
      <defs>
        <radialGradient id="st-sun" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#FFF3B0" />
          <stop offset="0.55" stopColor="#FFC53D" />
          <stop offset="1" stopColor="#F59E0B" />
        </radialGradient>
      </defs>
      <path d={rays} stroke="#FFFFFF" strokeWidth="17" strokeLinecap="round" />
      <circle cx="60" cy="45" r="29" fill="#FFFFFF" />
      <path d={rays} stroke="#FFB224" strokeWidth="7" strokeLinecap="round" />
      <circle cx="60" cy="45" r="24" fill="url(#st-sun)" />
      <ellipse cx="51" cy="35" rx="8" ry="4.5" fill="rgba(255,255,255,0.55)" transform="rotate(-30 51 35)" />
    </svg>
  );
}

const STICKERS: Record<StickerKind, () => React.JSX.Element> = {
  barbell: Barbell,
  coffee: IcedCoffee,
  piano: Piano,
  bubble: MbtiBubble,
  ball: Basketball,
  sun: Sun,
};

export function Sticker({ kind }: { kind: StickerKind }) {
  const Art = STICKERS[kind];
  return <Art />;
}
