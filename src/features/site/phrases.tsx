import { splitKeep } from "./text";

// auto-phrase でも途中で切れる語。実際に崩れる所だけ足す。
const KEEP = ["しばよこ", "3 ヶ月", "「Mach Scout」", "(AI Innovator Hackathon)", "チーム内MVPを", "経験報告書を"];

const WORDS = ["しばよこ", "3 ヶ月", "「Mach Scout」"];

export function Phrases({ text }: { text: string }) {
  return splitKeep(text, KEEP).map((segment, i) =>
    segment.keep ? (
      <span key={i} className={WORDS.includes(segment.text) ? "keep-word" : "keep"}>
        {segment.text}
      </span>
    ) : (
      segment.text
    ),
  );
}
