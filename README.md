# SoulVerse — The Oracle of Love

Every soul has a story. Discover yours.

A browser-only romantic story game. Fictional scores and readings cannot reveal anyone’s feelings, identify a soulmate or predict the future.

## Run locally

Use Node 22.12+ or a compatible later version with npm. Work in the project root.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. No credentials or network services are required once installed. Reading inputs are held in tab memory. The header offers default-on sound after the first interaction and quality controls. See [privacy](docs/PRIVACY.md).

## Verify and package

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npm run e2e -- --workers=1
npm run test:circles
npm run preview
```

Playwright uses installed Google Chrome. Tests start Vite automatically and capture PNGs under evidence/. For a production run, start preview in a separate terminal and set SV_URL to its URL before running e2e. On PowerShell use npm.cmd if local script execution is restricted. The PostgreSQL tests use PGlite in memory with simulated Supabase Auth. The separate test:circles command uses two browser contexts on a loopback-only test build with intercepted email verification and real SQL. It uses no remote accounts. To check other engines, install Playwright browsers with npx playwright install firefox webkit, set SV_BROWSER to firefox or webkit and run npm run e2e -- e2e/soul.spec.ts e2e/readings.spec.ts. The Web Audio and CDP probes are Chrome-specific. Clear SV_BROWSER for Chrome.

## Architecture

React, TypeScript and React Router render a Vite SPA. Tailwind provides the CSS foundation. Home, shared export and settings components live under src/. The lazy soul module owns Zod validation, the [prediction engine](docs/PREDICTION_ENGINE.md), ritual and seven story chapters. The readings module contains tarot, daily, zodiac, crush, wheel and Secret Crush. Private circles use verified Supabase email codes when configured. A labelled local demonstration is available without credentials. The storybook has English and Hinglish dialogue, quote, timeline and letter options. Downloadable images are composed locally using html-to-image. The effects module coordinates Howler and adaptive quality independently of route changes.

- [Animation](docs/ANIMATION_GUIDE.md) and [audio](docs/AUDIO_GUIDE.md)
- [Asset credits](docs/ASSET_CREDITS.md) and [third-party notices](public/NOTICES.txt)
- [Performance and validation](docs/PERFORMANCE_REPORT.md)
- [Optional Supabase setup](docs/SUPABASE.md)

## Vercel preparation

After approval, use the project root and Vite preset with npm ci, npm run build and dist as the output directory. No environment variables are needed for demo mode. vercel.json routes extensionless SPA deep links to index.html and adds response headers. Verify /soulmate, /oracle, /hidden, fonts, sound and downloads on a preview before promoting it. No publishing step runs from these scripts. See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).
