import { Fragment } from "react";
import { useLocale } from "next-intl";
import { phraseTokens } from "./phrase-tokens";

/** 日本語は文節の間に <wbr> を入れる。サーバーでだけ描く。 */
export function Phrases({ text }: { text: string }) {
  if (useLocale() !== "ja") return text;

  return phraseTokens(text).map((token, i) => {
    if (token === "break") return <wbr key={i} />;
    if (!token.keep) return <Fragment key={i}>{token.text}</Fragment>;
    return (
      // 長い括弧書きは、収まらない幅では中で折れるようにする
      <span key={i} className={token.text.startsWith("(") ? "keep" : "keep-word"}>
        {token.text}
      </span>
    );
  });
}
