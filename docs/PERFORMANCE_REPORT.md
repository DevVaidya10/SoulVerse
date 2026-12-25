# SoulVerse validation · 25 December 2026

## Latest local production audit

The final Lighthouse mobile test on the landing page scored 98 performance, 100 accessibility, 100 best practices and 100 SEO. Largest Contentful Paint was 2.3 s, Total Blocking Time 10 ms and Cumulative Layout Shift 0.001. Report file in the local workspace is evidence/final.json.

Earlier performance scores in this session were 71, 78 and 89. Test load, caching and browser startup can change results. These are simulated local checks, not field metrics or an accessibility certification. The app now selects a 107,176-byte WebP on small screens instead of the 367,456-byte desktop asset, defers below-fold rendering, reduces decorative layers and combines SVG rays into a single path per card.

To reproduce, run npm run build and npm run preview. Then run the following in another terminal.

```sh
npx lighthouse http://localhost:4173 --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=./evidence/final.json --chrome-flags="--headless=new" --quiet
```

## Functional checks

- Lint, type checking, 16 Vitest tests including local PostgreSQL authorization, and the production build passed. Vite reported dependency-level use client directive warnings. Main JS was 102.16 kB gzip.
- Chrome passed 15 Playwright cases. Firefox and WebKit each passed the 7 reading and soulmate cases. After screenshot review the final reduced-motion reveal removes card backs entirely. Additional targeted runs verify the change.
- The separate two-browser test passed with the Supabase client, simulated email endpoints and real SQL running in PGlite. Both participants authenticated in the fixture. Invitation, consent, one-sided choice privacy, mutual match, block and deletion were exercised. No hosted Supabase account or real email was used.
- Daily fortune, result and letter downloads measured 1080 by 1920 pixels. Default result and letter exports omit the visitor name.
- A missing music request showed a recoverable message. An already loaded wheel remained usable with networking disabled. No offline first-load support is claimed.

## Timing and limits

The two-worker Chrome run before the final card fix sampled these local home page values. Event is the longest observed Event Timing entry in the short menu and dialog exercise, not field INP.

| Viewport | LCP ms | Layout shift | Longest task ms | Event ms |
|---|---:|---:|---:|---:|
| 1440 × 900 | 1388 | 0.00061 | 505 | 544 |
| 1366 × 768 | 804 | 0.00076 | 269 | 304 |
| 768 × 1024 | 948 | 0.00024 | 203 | 224 |
| 390 × 844 | 812 | 0.00072 | 135 | 160 |

Some interaction samples exceeded 200 ms during concurrent testing. Check field interaction performance under real deployment conditions. Chrome CDP after four and six repeated route cycles measured 4.88 and 4.92 MB collected JS heap and 198 listeners at both samples. This is a short observation, not a long-running leak test. The earlier Web Audio probe observed a single 32-second loop across route changes and card click and sound starts within the same millisecond. Actual speaker latency can vary.

Physical phones, Safari itself, sustained frame rate, real hosted authentication and public deployment remain unverified. WebKit runs use the Playwright build on Windows.
