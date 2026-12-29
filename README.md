# Rockbusters

A daily music guessing game based on Karl Pilkington's cryptic clues from the
XFM show. Each day presents one mangled clue and gives players five attempts to
name the artist or band.

Play it at [rockbusters.lol](https://rockbusters.lol).

## Features

- A new Rockbusters clue each day, with a countdown to the next one
- Tolerant answer matching and five guesses per round
- Audio of each day's clue, and of the answer once the round ends
- Shareable results without answer spoilers
- Win and streak statistics, kept in the browser
- Light and dark themes
- Responsive, installable web app
- Product analytics and feature flags through PostHog, plus Vercel Analytics
  and Speed Insights in production

## Stack

- Next.js 16 and React 19
- TypeScript and Tailwind CSS
- Vitest for unit tests
- Playwright for component and end-to-end tests
- Vercel for hosting

## Local development

You need Node.js 26 and pnpm 12.29 (the version pinned in `package.json`).
Install dependencies:

```sh
pnpm install
```

Create `.env.local` with the required local configuration:

```dotenv
FETCH_SELF_URL=http://localhost:3000
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
NEXT_PUBLIC_POSTHOG_KEY=your_posthog_project_key
```

Start the development server:

```sh
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

### Environment variables

Variables are validated in `lib/env.ts`. The app fails to start or build
when a required one is missing.

| Variable | Required | Purpose |
| --- | --- | --- |
| `FETCH_SELF_URL` | Yes | Absolute site URL, used for metadata, the sitemap and Open Graph links |
| `NEXT_PUBLIC_POSTHOG_HOST` | Yes | PostHog host for server-side feature flag requests. Browser analytics go through the `/rbx` rewrite in `next.config.mjs` |
| `NEXT_PUBLIC_POSTHOG_KEY` | Yes | PostHog project key |
| `ROCKBUSTERS_AUDIO_BASE_URL` | No | Base URL of the audio clip storage. Defaults to the project's public bucket |
| `ROCKBUSTERS_AUDIO_TOKEN_SECRET` | No | Secret of at least 16 characters for signing clue audio URLs. Defaults to a value derived from `FETCH_SELF_URL` |
| `VERCEL_ENV` | No | Set by Vercel. Preview deployments skip PostHog and always show previous guesses. Production loads Vercel Analytics and Speed Insights |

## Useful commands

```sh
pnpm lint                 # lint the codebase
pnpm exec tsc --noEmit    # type-check
pnpm knip                 # find unused files, exports and dependencies
pnpm test                 # run unit tests
pnpm test:watch           # run unit tests in watch mode
pnpm test:ct              # run component tests
pnpm test:e2e             # run browser tests
pnpm build                # create a production build
pnpm start                # serve the production build
```

The Playwright suites start their own servers and need Chromium:

```sh
pnpm exec playwright install chromium
```

`pnpm test:ct` serves the component gallery in `playwright/gallery` with Vite
on port 3100. `pnpm test:e2e` runs `pnpm dev` on port 3219 with test values
for the required environment variables, so it needs no `.env.local`.

## Project structure

- `app/`: routes, layout, metadata, the Open Graph image and API routes
- `app/api/audio/`: proxies clue and answer audio from the audio storage
- `app/api/cron/`: revalidates the home page for the new day
- `components/ui/`: game and interface components
- `lib/`: question bank, game logic, configuration, analytics and audio helpers
- `proxy.ts`: assigns each visitor an anonymous ID cookie for PostHog feature
  flags
- `tests/`: Playwright component and end-to-end tests. Unit tests sit next to
  the code they cover

## How the daily puzzle works

The puzzle is selected from the question bank in `lib/questions.ts` using the
number of days since the launch date in `lib/config.ts`. This keeps the daily
answer deterministic without a database. A Vercel cron job (`vercel.json`)
calls `/api/cron` at 00:00 UTC each day to revalidate the home page. Guesses,
statistics and display preferences are stored in the browser. The current streak
counts wins on consecutive days, so a missed day resets it.

The previous guesses list is controlled by the `previous-guesses` PostHog
feature flag.

## Deployment

The site is hosted on Vercel. Pushes to `main` deploy to production, and pull
requests get preview deployments. GitHub Actions (`.github/workflows/ci.yml`)
runs knip, lint, type-checking, unit tests, a production build, component
tests and end-to-end tests on every pull request and push to `main`.

## Disclaimer

Rockbusters is an unofficial fan project. It is not affiliated with Karl
Pilkington, XFM, Global, or any artists referenced by the clues.
