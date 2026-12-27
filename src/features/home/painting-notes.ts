/**
 * 絵の裏に出す題名と想い。番号はサイトで絵が並ぶ順（1 から）。
 * どちらかを書いた絵だけが裏返る。例:
 *   3: { title: "夜の駅", note: "帰り道に見た色で描いた。" },
 * note の中の改行はそのまま出る。
 */
export type PaintingNotes = Record<number, { title?: string; note?: string }>;

export const PAINTING_NOTES: PaintingNotes = {};
