# Sound and motion controls

Sound is enabled by default. Music starts on the first click, tap or ordinary keypress. Using the speaker to mute first prevents playback. Use the speaker to enable or mute sound. The adjacent sliders icon opens settings for music, effects and graphics. “Enter silently” mutes both channels. Each volume, the last mute preference and the graphics selection persist in `soulverse.settings.v1` when local storage is available. A saved mute choice survives reload. “Clear My Data” unloads audio and removes these settings.

Howler loads a single looping source after activation, outside the route tree. Initial music gain is 20% and effects gain is 22%. The track fades in and out, pauses in background tabs, resumes on return and drops to 38% of its set gain during the main reveal. The sound manager preloads the flip, shuffle and tick samples on activation and loads other effects on demand. Call `sound(cue)` on an interaction or transition. Duplicate playback is suppressed and concurrent effects are limited to three. A failed music request leaves the readings available and shows a status in settings.

## Local asset manifest

All paths are relative to `public/assets/audio/`. No external libraries of sample recordings, stock music or remote players are used.

| Asset | Use | Origin |
| --- | --- | --- |
| thread.mp3 | Looping ambient instrumental | Original OpenAI Sound generation for SoulVerse, edited in FFmpeg |
| flip.wav | Card turn | Original model of cardstock friction, flex and table contact |
| shuffle.wav | Deck shuffle | Original 19-card riffle with deck taps |
| tick.wav | Wheel segment crossing | Damped resonances and noise |
| magic.wav | Wheel stop and short reveals | Two synthesized bell tones |
| paper.wav | Letter opening | Procedural rustle |
| reveal.wav | Final reveal | Synthesized layered chime |
| click.wav | Optional soft confirmation cue | Decaying sine sweep |

The 42-second original recording contained a quiet tail. The app uses seconds 4–36, with the last four seconds crossfaded into seconds 0–4 using quarter-sine curves. A 4 dB gain adjustment precedes MP3 encoding with libmp3lame quality 2. The local stereo file decoded to 32 seconds at 48 kHz, with measured peak −6.6 dBFS and mean −19.6 dBFS. The recording, edited loop, join and effects were auditioned. Perceived loudness varies by device. Regenerate all seven 24 kHz mono PCM effects from the project root with `node scripts/render-effects.mjs`. The music file is already packaged and does not require a generator, token or service at runtime.

## Adaptive graphics

The automatic setting starts at balanced, or performance when the browser reports at most two hardware threads or 2 GB of device memory. Three slow 1.8-second sampling windows below 38 frames per second lower automatic quality to performance. Samples above 47 reset the counter. Intermediate rates hold it steady. A downgrade lasts until a settings change or reload to prevent oscillation. Manual modes bypass sampling. The operating system’s reduced-motion preference overrides all modes with performance quality. The document root exposes `data-quality` and `data-paused` to animations. Hidden tabs suspend frame sampling.

Run `npm run test -- src/graphics.test.ts` for budget checks and `npm run e2e -- e2e/effects.spec.ts` for browser playback and control checks. The browser tests observe actual Web Audio sources. They do not measure loudspeaker output.
