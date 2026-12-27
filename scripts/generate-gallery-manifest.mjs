// public/gallery の原本から表示用の webp と静的なマニフェストを作る。
// Cloudflare Workers には実行時のファイルシステムがないため、
// ディレクトリ走査と変換はビルド時に済ませる。
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const sourceDir = path.join(process.cwd(), "public", "gallery");
const outDir = path.join(process.cwd(), "public", "gallery-web");
const outFile = path.join(process.cwd(), "src", "features", "paintings", "manifest.ts");

const files = (await fs.readdir(sourceDir))
  .filter((file) => /\.(png|jpe?g|webp|gif|avif)$/i.test(file))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });

const paintings = await Promise.all(
  files.map(async (file) => {
    const src = `/gallery-web/${path.parse(file).name}.webp`;
    const { width, height } = await sharp(path.join(sourceDir, file))
      .rotate()
      .webp({ quality: 75, effort: 6 })
      .toFile(path.join(process.cwd(), "public", src));
    return { file, src, width, height };
  }),
);

const contents = `// このファイルは scripts/generate-gallery-manifest.mjs が生成します。手で編集しないこと。
export const paintings = [
${paintings.map((p) => `  ${JSON.stringify(p)},`).join("\n")}
] as const;
`;

await fs.writeFile(outFile, contents);
console.log(`gallery: ${files.length} images -> public/gallery-web, ${path.relative(process.cwd(), outFile)}`);
