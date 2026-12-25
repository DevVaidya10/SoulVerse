// Original short sound effects. Rebuild with node scripts/render-effects.mjs.
import { mkdirSync, writeFileSync } from "node:fs";

const directory = new URL("../public/assets/audio/", import.meta.url);
mkdirSync(directory, { recursive: true });
const rate = 24000;
let seed = 817231;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function render(name, duration, peak, synth) {
  const samples = Float32Array.from(
    { length: Math.round(rate * duration) },
    (_, i) => {
      const t = i / rate;
      return synth(t) * Math.min(1, t / 0.002, (duration - t) / 0.02);
    },
  );
  const gain =
    peak / samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  const wav = Buffer.alloc(44 + samples.length * 2);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) =>
    wav.writeInt16LE(Math.round(s * gain * 32767), 44 + i * 2),
  );
  writeFileSync(new URL(name + ".wav", directory), wav);
}
const wave = (t, f) => Math.sin(t * Math.PI * 2 * f);
const pulse = (t, center, width) => Math.exp(-(((t - center) / width) ** 2));
function rustle(name, seconds, offsets) {
  let low = 0,
    mid = 0;
  render(name, seconds, 0.43, (t) => {
    low += 0.12 * (noise() - low);
    mid += 0.48 * (low - mid);
    const envelope = offsets.reduce(
      (v, s) => v + pulse(t, s, 0.037) + 0.55 * pulse(t, s + 0.048, 0.012),
      0,
    );
    return envelope * (mid + (low - mid) * (0.65 + 0.2 * wave(t, 41)));
  });
}
// A stiff card flexes, slips against the deck, then taps the table.
// Each release excites short, damped bending modes and a dry edge transient.
function cards(name, duration, releases) {
  let low = 0,
    smooth = 0,
    previous = 0;
  render(name, duration, 0.52, (t) => {
    const grain = noise();
    low += 0.16 * (grain - low);
    smooth += 0.6 * (grain - smooth);
    const edge = smooth - previous;
    previous = smooth;
    const friction = (smooth - low) * (0.8 + 0.2 * wave(t, 63));
    const slide =
      name === "flip"
        ? pulse(t, 0.077, 0.044)
        : pulse(t, 0.105, 0.065) + pulse(t, 0.4, 0.11);
    let sample = 0.32 * slide * friction;
    for (const [start, gain, pitch] of releases) {
      const x = t - start;
      if (x < 0 || x > 0.095) continue;
      const flex =
        (wave(x, pitch * (1 - 2 * x)) +
          0.42 * wave(x, pitch * 2.56) +
          0.22 * wave(x, pitch * 4.23)) *
        Math.exp(-148 * x);
      sample +=
        gain *
        (0.27 * flex +
          edge * Math.exp(-310 * x) +
          0.65 * friction * Math.exp(-94 * x));
    }
    return sample;
  });
}
cards("flip", 0.28, [
  [0.016, 0.34, 510],
  [0.103, 0.88, 375],
  [0.156, 0.72, 192],
  [0.166, 0.31, 235],
]);
cards("shuffle", 0.72, [
  [0.024, 0.46, 310],
  [0.12, 0.48, 285],
  ...Array.from({ length: 19 }, (_, i) => [
    0.167 + i * 0.014 + i * i * 0.00048 + 0.003 * Math.sin(7 * i),
    0.48 + 0.21 * Math.cos(i * 4.4),
    335 + 96 * Math.sin(i * 2.3),
  ]),
  [0.615, 0.88, 185],
  [0.628, 0.48, 245],
]);
// Keep the independent paper and dial samples reproducible.
seed = 817231;
for (let i = 0; i < Math.round(0.86 * rate); i++) noise();
rustle("paper", 0.78, [0.08, 0.19, 0.22, 0.33, 0.49, 0.59, 0.64]);
render(
  "tick",
  0.075,
  0.21,
  (t) =>
    (wave(t, 920) + 0.42 * wave(t, 1740) + noise() * 0.27) * Math.exp(-88 * t),
);
render("click", 0.12, 0.17, (t) => wave(t, 580 - 540 * t) * Math.exp(-40 * t));
function chime(name, frequencies, seconds) {
  render(name, seconds, 0.31, (t) =>
    frequencies.reduce((sum, f, i) => {
      const x = t - i * 0.09;
      if (x < 0) return sum;
      return (
        sum +
        Math.min(1, x * 26) *
          Math.exp((-5 * x) / seconds) *
          (wave(x, f) + 0.26 * wave(x, 2.006 * f) + 0.12 * wave(x, 3.02 * f))
      );
    }, 0),
  );
}
chime("magic", [587.33, 880], 1.18);
chime("reveal", [293.66, 440, 587.33, 880, 1174.66], 2.65);
