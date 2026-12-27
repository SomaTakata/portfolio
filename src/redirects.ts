// next.config.ts から読む。ロケールの proxy より先に処理される
export const redirects = [
  // 廃止したページは、同じ言語のトップへ恒久的に送る
  { source: "/:locale(en|ja)/activity", destination: "/:locale", permanent: true },
  // 1ページにまとめたページは、その場所へ送る（戻せるように一時的）
  ...[
    ["experience", "experience"],
    ["works", "works"],
    ["news", "blog"],
    ["skills", "skills"],
    ["gallery", "arts"],
  ].map(([from, to]) => ({
    source: `/:locale(en|ja)/${from}`,
    destination: `/:locale#${to}`,
    permanent: false,
  })),
];
