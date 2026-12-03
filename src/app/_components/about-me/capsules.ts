// 캡슐 6개와, 칸에 넣었을 때 보여 줄 자기소개

export type StickerKind = "barbell" | "coffee" | "piano" | "bubble" | "ball" | "sun";

export type Capsule = {
  key: string;
  label: string;
  /** 캡슐 윗뚜껑 색 */
  color: string;
  /** 강조 단어 글자색 */
  ink: string;
  text: string;
  sticker: StickerKind;
  /** 본문에서 굵게 강조할 단어 */
  em: string[];
};

export const CAPSULES: Capsule[] = [
  {
    key: "fit",
    label: "운동",
    color: "#0090FF",
    ink: "#0D74CE",
    text: "어떤 일을 하더라도 체력은 필수죠!\n운동을 좋아해 꾸준히 체력을 유지하고 있습니다!",
    sticker: "barbell",
    em: ["체력"],
  },
  {
    key: "drink",
    label: "최애 음료",
    color: "#D77757",
    ink: "#A85D44",
    text: "커피를 좋아합니다!\n1일 1커피를 매일 지키고 있습니다!",
    sticker: "coffee",
    em: ["1일 1커피", "커피"],
  },
  {
    key: "music",
    label: "작업 음악",
    color: "#202020",
    ink: "#202020",
    text: "피아노 음악을 주로 들어요!\n작업을 할 때는 잔잔한 선율이 집중에 도움됩니다!",
    sticker: "piano",
    em: ["피아노 음악"],
  },
  {
    key: "mbti",
    label: "성격",
    color: "#5EB1EF",
    ink: "#0D74CE",
    text: "ENTJ입니다!\n행동하기 전에 계획을 미리 세우고 행동하는 편입니다!",
    sticker: "bubble",
    em: ["ENTJ", "계획"],
  },
  {
    key: "hobby",
    label: "취미",
    color: "#FFC53D",
    ink: "#AB6400",
    text: "고등학생 때부터 농구를 좋아했습니다!\n그물에 촥 감기는 소리가 시원하고 매력적으로 느껴지지 않나요?",
    sticker: "ball",
    em: ["농구"],
  },
  {
    key: "style",
    label: "일하는 스타일",
    color: "#6E6E6E",
    ink: "#3A3A3A",
    text: "저는 아침형 인간이에요!\n특히, 일을 끝마칠 때까지 붙어서 해결하는 집요함이 있습니다!",
    sticker: "sun",
    em: ["아침형", "집요함"],
  },
];

export function capsuleByKey(key: string) {
  return CAPSULES.find((capsule) => capsule.key === key)!;
}

export type TextPart = { text: string; strong: boolean };

/**
 * 강조 단어(예: 체력)를 찾아 조각으로 나눈다.
 * 타이핑 중이라 줄 끝에 단어 앞부분만 써진 경우도 강조로 본다.
 */
export function emphasize(text: string, words: string[]): TextPart[] {
  const plain = (t: string): TextPart => ({ text: t, strong: false });
  const strong = (t: string): TextPart => ({ text: t, strong: true });
  const parts: TextPart[] = [];
  let rest = text;

  while (rest.length) {
    let at = -1;
    let word = "";
    words.forEach((w) => {
      const found = rest.indexOf(w);
      if (found >= 0 && (at < 0 || found < at)) {
        at = found;
        word = w;
      }
    });

    if (at < 0) {
      const tail = Math.max(0, ...words.map((w) => partialTailLength(rest, w)));
      if (tail) {
        parts.push(plain(rest.slice(0, rest.length - tail)), strong(rest.slice(rest.length - tail)));
      } else {
        parts.push(plain(rest));
      }
      break;
    }

    if (at > 0) parts.push(plain(rest.slice(0, at)));
    parts.push(strong(word));
    rest = rest.slice(at + word.length);
  }

  return parts.filter((part) => part.text);
}

// 글이 강조 단어의 앞부분으로 끝나면 그 길이 (아니면 0)
function partialTailLength(text: string, word: string) {
  for (let n = word.length - 1; n > 0; n--) {
    if (text.endsWith(word.slice(0, n))) return n;
  }
  return 0;
}
