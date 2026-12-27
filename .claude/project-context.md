# Portfolio Project Context

## Project Overview
https://somatakata.com の個人ポートフォリオ。経歴・作品・ニュース・絵・履歴書を表示する（スキルはメニューに出さず /skills に残す）。見た目はライトのみ。バックエンドを持たない静的寄りのサイト。

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4（新しい画面は `src/features/site/site.css`。shadcn/ui の Button は履歴書だけが使う）
- **i18n**: next-intl (`en` / `ja`、`localePrefix: "always"`)
- **Hosting**: Cloudflare Workers (`@opennextjs/cloudflare`)

データベース・認証・管理画面はない。2026年9月に better-auth / Neon Postgres / drizzle / dashboard を全て撤去した。

## Content
コンテンツは `src/i18n/messages/{ja,en}.json` を直接編集して push する。各セクションの `items` 配列は新しい順（先頭が最新）。

絵は `public/gallery/` に原本を置く。`predev` / `prebuild` の `scripts/generate-gallery-manifest.mjs` が表示用の webp（`public/gallery-web/`、git に含めない）と `src/features/paintings/manifest.ts`（コミットする）を作る。並び順は `src/features/paintings/painting-order.ts`（一覧に無い絵は先頭に出る）。

## 画面
- `src/features/site/`: ロゴ・ヘッダ・一覧・トップ・404。700px 以下がスマホのデザイン。
- `src/features/intro/`: トップの登場アニメ（素材は `public/intro/`、版番号つきで immutable）。最初の表示と再読み込みだけ流れる。
- `src/features/paintings/`: 絵を1枚ずつ見せる画面。
- 日本語の改行は BudouX（`phrase-tokens.ts`、サーバーだけ）。足りない語は `KEEP` に足す。
- `/resume` だけは旧来の書体を `resume/layout.tsx` で読み込む。
- `/{locale}/activity` は廃止し、`next.config.ts` で `/{locale}` へリダイレクトする。

## Constraints
- Workers には実行時のファイルシステムがない。`fs` でディレクトリを走査せず、必要ならビルド時にマニフェストを生成する。
- `src/proxy.ts` は next-intl のロケールルーティングのみ。認証ロジックを足さない。
- 環境変数もシークレットも使っていない（Worker のシークレットは 0 件）。
- デプロイ (`bun run deploy`) の認証は `.dev.vars` の `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` をシェルに読み込んで行う（`set -a && . ./.dev.vars && set +a && bun run deploy`）。wrangler は `.dev.vars` を認証に使わない。手順は README の Deploy 節。

## Architecture Principles
- Feature-based organization (`src/features/`)
- 型は `src/types/index.d.ts` と各 `src/components/shared/*` に置く
- 使われていないコンポーネントや依存は残さない
