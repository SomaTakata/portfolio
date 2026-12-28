// サイトで使う文字だけの Zen Kaku Gothic New を作り直す。文字を足して characters.test.ts が落ちたときに使う。
//
//   bun scripts/subset-zen-kaku.mjs <フォルダ>
//
// フォルダには元の ttf を Medium.ttf と Bold.ttf の名前で置く（大きいのでコミットしない）。
// 入手先: https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew
//   ZenKakuGothicNew-Medium.ttf, ZenKakuGothicNew-Bold.ttf（ライセンスは src/features/site/zen-kaku/OFL.txt）
// uv（uvx）が必要。
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { pageCharacters } from "../src/features/site/zen-kaku/characters.tsx";

const from = process.argv[2];
if (!from) throw new Error("ttf のあるフォルダを指定してください");
const to = path.join(process.cwd(), "src/features/site/zen-kaku");
const list = path.join(to, "chars.txt");
writeFileSync(list, pageCharacters());

for (const weight of ["Medium", "Bold"]) {
  execFileSync(
    "uvx",
    [
      "--from",
      "fonttools[woff]",
      "pyftsubset",
      path.join(from, `${weight}.ttf`),
      `--text-file=${list}`,
      "--flavor=woff2",
      "--layout-features=*",
      `--output-file=${path.join(to, `${weight}.woff2`)}`,
    ],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
}
