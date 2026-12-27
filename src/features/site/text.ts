/** 最初の一文。「。」と「. 」のどちらでも切る。区切りが無ければ全文。 */
export function firstSentence(text: string): string {
  const match = text.match(/。|\.(?= )/);
  return match ? text.slice(0, match.index! + 1) : text;
}
