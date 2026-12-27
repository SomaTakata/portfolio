/** 最初の一文。「。」と「. 」のどちらでも切る。区切りが無ければ全文。 */
export function firstSentence(text: string): string {
  const match = text.match(/。|\.(?= )/);
  return match ? text.slice(0, match.index! + 1) : text;
}

export type Segment = { text: string; keep: boolean };

/** 途中で改行させたくない語を切り分ける（日本語の改行対策）。 */
export function splitKeep(text: string, phrases: readonly string[]): Segment[] {
  const segments: Segment[] = [];
  let rest = text;
  while (rest) {
    let at = -1;
    let found = "";
    for (const phrase of phrases) {
      const i = rest.indexOf(phrase);
      if (i !== -1 && (at === -1 || i < at)) [at, found] = [i, phrase];
    }
    if (at === -1) {
      segments.push({ text: rest, keep: false });
      break;
    }
    if (at > 0) segments.push({ text: rest.slice(0, at), keep: false });
    segments.push({ text: found, keep: true });
    rest = rest.slice(at + found.length);
  }
  return segments;
}
