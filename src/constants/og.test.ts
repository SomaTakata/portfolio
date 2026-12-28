import { expect, test } from "bun:test";
import { siteConfig } from "./site.config";

test("the share image exists at the size the metadata states", async () => {
  const path = new URL(siteConfig.og).pathname;
  const layout = await Bun.file("src/app/[locale]/layout.tsx").text();
  const view = new DataView(await Bun.file(`public${path}`).arrayBuffer());
  const [width, height] = [view.getUint32(16), view.getUint32(20)];
  expect([width, height]).toEqual([2400, 1260]);
  expect([...layout.matchAll(/width: (\d+),\s+height: (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])])).toEqual([
    [width, height],
    [width, height],
  ]);
});
