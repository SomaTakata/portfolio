// 日本語を文節に区切る（BudouX）。WebKit には word-break: auto-phrase が無いため。
// サーバーでだけ使う。クライアントの部品から import しないこと。
import { loadDefaultJapaneseParser } from "budoux";

/**
 * BudouX で足りない語だけを足す。語の中では改行せず、語の前では改行できる。
 * 誤って分ける語・空白を含む語・長い塊の中に区切りが欲しい語。
 */
export const KEEP = [
  "第１回",
  "として",
  "3 ヶ月",
  "「Mach Scout」",
  "(AI Innovator Hackathon)",
  "経験報告書を",
  "『しばよこ』",
];

export type PhraseToken = { text: string; keep: boolean } | "break";

const parser = loadDefaultJapaneseParser();
const OPENING = /[「『（(【]/;

export function phraseTokens(text: string): PhraseToken[] {
  const breaks = new Set<number>();
  let position = 0;
  for (const chunk of parser.parse(text)) {
    if (position > 0) breaks.add(position);
    position += chunk.length;
  }

  const kept: [start: number, end: number][] = [];
  for (const phrase of KEEP) {
    for (let at = text.indexOf(phrase); at !== -1; at = text.indexOf(phrase, at + phrase.length)) {
      kept.push([at, at + phrase.length]);
    }
  }
  for (const [start, end] of kept) {
    for (let i = start + 1; i < end; i++) breaks.delete(i);
    if (start > 0 && !OPENING.test(text[start - 1])) breaks.add(start);
  }

  const edges = [...new Set([0, text.length, ...breaks, ...kept.flat()])].sort((a, b) => a - b);
  const tokens: PhraseToken[] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [from, to] = [edges[i], edges[i + 1]];
    if (breaks.has(from)) tokens.push("break");
    tokens.push({
      text: text.slice(from, to),
      keep: kept.some(([start, end]) => start === from && end === to),
    });
  }
  return tokens;
}
