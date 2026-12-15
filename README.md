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
Use separate development and production keys. When rotating a key, update
`.env.local` and the Netlify build environment with their respective replacements.
Verify search and playback on each origin before disabling the old key.

## Test and deploy

- `pnpm lint` checks JavaScript, React Hooks and JSX accessibility with ESLint.
- `pnpm test` runs the Vitest component tests with mocked YouTube results.
  Neither tests nor lint require an API key.
- `pnpm build` requires a nonblank `VITE_YOUTUBE_API` and creates the production
  site in `dist/`. The build does not check credentials against YouTube.
- `pnpm preview` serves that build locally.

For Netlify, set `VITE_YOUTUBE_API` in the build environment, use
`pnpm build` as the build command and publish `dist`. Rebuild after key changes.

[Live demo](https://youtubeapistream.netlify.app)
