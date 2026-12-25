import { Howl } from "howler";

export type Cue =
  "flip" | "shuffle" | "tick" | "paper" | "reveal" | "magic" | "click";
export type Levels = { music: number; effects: number };

let music: Howl | undefined;
let enabled = false;
let ducked = false;
let levels: Levels = { music: 20, effects: 22 };
let duckTimer: number | undefined;
let pauseTimer: number | undefined;
const clips = new Map<Cue, Howl>();
const lastPlayed = new Map<Cue, number>();

function fade(duration: number) {
  clearTimeout(pauseTimer);
  if (!music || music.state() !== "loaded") return;
  const target =
    enabled && !document.hidden
      ? (levels.music / 100) * (ducked ? 0.38 : 1)
      : 0;
  if (target && !music.playing()) music.play();
  music.fade(music.volume(), target, duration);
  if (target === 0)
    pauseTimer = window.setTimeout(() => music?.pause(), duration + 30);
}

function clip(cue: Cue) {
  const existing = clips.get(cue);
  if (existing) return existing;
  const effect = new Howl({
    src: ["/assets/audio/" + cue + ".wav"],
    volume: levels.effects / 100,
  });
  clips.set(cue, effect);
  return effect;
}

function stopEffects() {
  clearTimeout(duckTimer);
  ducked = false;
  for (const effect of clips.values()) effect.stop();
}

export function mix(active: boolean, settings: Levels) {
  const changed = enabled !== active;
  enabled = active;
  levels = settings;
  if (active && !music) {
    music = new Howl({
      src: ["/assets/audio/thread.mp3"],
      loop: true,
      volume: 0,
      onload: () => fade(1200),
      onloaderror: () => window.dispatchEvent(new Event("sv-music-error")),
      onplayerror: () => window.dispatchEvent(new Event("sv-music-error")),
    });
    clip("flip");
    clip("shuffle");
    clip("tick");
  }
  if (!active || !levels.effects) stopEffects();
  else for (const effect of clips.values()) effect.volume(levels.effects / 100);
  fade(changed ? (active ? 900 : 160) : 90);
}

export function syncVisibility() {
  if (document.hidden) {
    clearTimeout(pauseTimer);
    stopEffects();
    music?.pause();
    music?.volume(0);
  } else fade(550);
}

export function sound(cue: Cue) {
  if (!enabled || document.hidden || !levels.effects) return;
  const now = performance.now();
  if (now - (lastPlayed.get(cue) ?? -Infinity) < (cue === "tick" ? 18 : 70))
    return;
  lastPlayed.set(cue, now);
  if (cue === "reveal") {
    stopEffects();
    ducked = true;
    fade(160);
    duckTimer = window.setTimeout(() => {
      ducked = false;
      fade(620);
    }, 2100);
  }
  const effect = clip(cue);
  if (effect.playing()) effect.stop();
  if ([...clips.values()].filter((item) => item.playing()).length < 3)
    effect.play();
}

export function disposeAudio() {
  enabled = false;
  clearTimeout(pauseTimer);
  stopEffects();
  for (const effect of clips.values()) effect.unload();
  clips.clear();
  lastPlayed.clear();
  music?.unload();
  music = undefined;
}
