# YouTube Video Search

Search YouTube and select a result to watch it in the embedded player.
Built with React 19, Vite and pnpm.

## Local setup

1. Install Node.js 24.15 or newer on the 24.x line and pnpm 11.19.0.
   If Corepack is installed, run `corepack enable` to use the version pinned in package.json.
2. Run `pnpm install --frozen-lockfile`.
3. Copy `.env.example` to `.env.local` and set `VITE_YOUTUBE_API` to a key
   with the YouTube Data API v3 enabled. Restart Vite after changing the file.
4. Run `pnpm dev` or `pnpm start` and open [localhost:3000](http://localhost:3000).

Vite includes client environment variables in the browser bundle. Restrict the
key to the YouTube Data API and the website origins where you run the app.
Use separate development and production keys.

## Test and deploy

- `pnpm test` runs the Vitest component tests with mocked YouTube results.
- `pnpm build` creates the production site in `dist/`.
- `pnpm preview` serves that build locally.

For Netlify, set `VITE_YOUTUBE_API` in the build environment, use
`pnpm build` as the build command and publish `dist`. Rebuild after key changes.

[Live demo](https://youtubeapistream.netlify.app)
