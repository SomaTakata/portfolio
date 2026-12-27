import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  turbopack: {},
  // 廃止したページは、同じ言語のトップへ恒久的に送る
  redirects: async () => [
    { source: "/:locale(en|ja)/activity", destination: "/:locale", permanent: true },
  ],
};

export default withNextIntl(nextConfig);

// Cloudflare のバインディング (IMAGES など) を `next dev` でも使えるようにする
initOpenNextCloudflareForDev();
