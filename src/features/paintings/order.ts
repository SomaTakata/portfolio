/** 明示した順に並べる。一覧に無い新しい絵は先頭に出す。 */
export function orderPaintings<T extends { file: string }>(
  paintings: readonly T[],
  order: readonly string[],
): T[] {
  const rank = new Map(order.map((file, i) => [file, i]));
  return [...paintings].sort(
    (a, b) => (rank.get(a.file) ?? -1) - (rank.get(b.file) ?? -1),
  );
}
