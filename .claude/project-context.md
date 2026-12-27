# Portfolio Project Context

## Project Overview
https://somatakata.com の個人ポートフォリオ。経歴・作品・ニュース・絵を1ページで見せ、履歴書は別ページ。見た目はライトのみ。バックエンドを持たない静的寄りのサイト。

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4（トップは `src/features/home/home.css`。shadcn/ui の Button は履歴書だけが使う）
- **i18n**: next-intl (`en` / `ja`、`localePrefix: "always"`)
- **Hosting**: Cloudflare Workers (`@opennextjs/cloudflare`)

データベース・認証・管理画面はない。2026年9月に better-auth / Neon Postgres / drizzle / dashboard を全て撤去した。

## Content
コンテンツは `src/i18n/messages/{ja,en}.json` を直接編集して push する。各セクションの `items` 配列は新しい順（先頭が最新）。

絵は `public/gallery/` に原本を置く。`predev` / `prebuild` の `scripts/generate-gallery-manifest.mjs` が表示用の webp（`public/gallery-web/`、git に含めない）と `src/features/paintings/manifest.ts`（コミットする）を作る。並び順は `src/features/paintings/painting-order.ts`（一覧に無い絵は先頭に出る）。

## 画面
- `src/features/home/`: `/en` と `/ja` の1ページ（ロゴ / About / Works / Blog / Arts / Contacts と、下に浮くメニュー）。`home-view.tsx` が要素を出し、`motion.ts` が id と class を手がかりに動かすので、名前を変えるときは両方直す。CSS は `home.css` で、他のページに漏らさないようすべて `.onepage` を通す。
- トップの文のうち About、Works の説明、Blog の短い題名は `home-view.tsx` と `content.ts` に直接書く。`|` は折ってよい所（`<wbr>`）。ニュースを足したら `content.ts` の `BLOG_CARDS` に短い題名と写真（`public/site/works/`）を足す。
- 絵の裏に出す題名と想いは `painting-notes.ts`。書いた番号の絵だけが裏返る。
- `src/features/intro/`: 登場の花の移動量と動画の選び方（素材は `public/intro/`、版番号つきで immutable）。登場はトップを最初から開いたときだけ流れる。
- `src/features/site/`: 404 とエラー画面、書体。
- `/resume` だけは旧来の書体を `resume/layout.tsx` で読み込む。
- 旧ページ（experience / works / news / skills / gallery）は `src/redirects.ts` でトップの該当する場所へ一時的にリダイレクトする。`/{locale}/activity` は `/{locale}` へ。

## Constraints
- Workers には実行時のファイルシステムがない。`fs` でディレクトリを走査せず、必要ならビルド時にマニフェストを生成する。
- `src/proxy.ts` は next-intl のロケールルーティングのみ。認証ロジックを足さない。
- 環境変数もシークレットも使っていない（Worker のシークレットは 0 件）。
- デプロイ (`bun run deploy`) の認証は `.dev.vars` の `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` をシェルに読み込んで行う（`set -a && . ./.dev.vars && set +a && bun run deploy`）。wrangler は `.dev.vars` を認証に使わない。手順は README の Deploy 節。

## Architecture Principles
- Feature-based organization (`src/features/`)
- 型は `src/types/index.d.ts` に置く
- 使われていないコンポーネントや依存は残さない
