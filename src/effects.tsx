import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, Volume2, VolumeX, X } from "lucide-react";
import { disposeAudio, mix, syncVisibility, type Levels } from "./audio";
import { observeQuality, type Preference, type Quality } from "./graphics";
import "./effects.css";

export { sound } from "./audio";

const key = "soulverse.settings.v1";
type Options = Levels & { quality: Preference; muted: boolean };
const defaults: Options = {
  music: 20,
  effects: 22,
  quality: "auto",
  muted: false,
};

function readOptions(): Options {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      value &&
      typeof value.muted === "boolean" &&
      ["auto", "high", "balanced", "performance"].includes(value.quality) &&
      [value.effects, value.music].every(
        (n) => Number.isInteger(n) && n >= 0 && n <= 100,
      )
    )
      return value;
  } catch {
    /* Storage is optional in private browsing. */
  }
  return defaults;
}

export function clearSettings() {
  try {
    localStorage.removeItem(key);
  } catch {
    /* Storage disabled. */
  }
  disposeAudio();
  window.dispatchEvent(new Event("sv-reset"));
}

export function Settings() {
  const [options, setOptions] = useState(readOptions);
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [current, setCurrent] = useState<Quality>("balanced");
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(
    () => observeQuality(options.quality, setCurrent),
    [options.quality],
  );
  useEffect(() => {
    function reset() {
      setOptions(defaults);
      setActive(false);
      setUnavailable(false);
      setOpen(false);
    }
    const warn = () => setUnavailable(true);
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("sv-reset", reset);
    window.addEventListener("sv-music-error", warn);
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("sv-reset", reset);
      window.removeEventListener("sv-music-error", warn);
      disposeAudio();
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function update(changes: Partial<Options>) {
    const next = { ...options, ...changes };
    const playing = changes.muted === undefined ? active : !changes.muted;
    setOptions(next);
    setActive(playing);
    mix(playing, next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Session only. */
    }
  }
  // Start inside a user gesture so mobile browsers can unlock Web Audio.
  useEffect(() => {
    if (active || options.muted) return;
    const start = (event: Event) => {
      if ((event.target as Element)?.closest?.("[data-sound-toggle]")) return;
      if (
        event instanceof KeyboardEvent &&
        (event.repeat ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          ["Shift", "Control", "Alt", "Meta", "Escape"].includes(event.key))
      )
        return;
      mix(true, options);
      setActive(true);
    };
    document.addEventListener("click", start, true);
    document.addEventListener("keydown", start, true);
    return () => {
      document.removeEventListener("click", start, true);
      document.removeEventListener("keydown", start, true);
    };
  }, [active, options]);
  const label = options.muted ? "Enable sound" : "Mute sound";
  return (
    <div className="sv-settings" ref={panel}>
      <button
        type="button"
        className="sv-control"
        data-sound-toggle
        aria-label={label}
        title={label}
        aria-pressed={!options.muted}
        onClick={() => update({ muted: !options.muted })}
      >
        {!options.muted ? <Volume2 size={19} /> : <VolumeX size={19} />}
      </button>
      <button
        type="button"
        className="sv-control"
        ref={trigger}
        title="Sound and graphics"
        aria-label="Sound and graphics"
        aria-expanded={open}
        aria-controls={open ? "sv-options" : undefined}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal size={18} />
      </button>
      {open && (
        <section id="sv-options" aria-label="Experience settings">
          <div className="sv-options-head">
            <strong>Sound &amp; graphics</strong>
            <button
              type="button"
              className="sv-control"
              aria-label="Close settings"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <X size={17} />
            </button>
          </div>
          <div className="sv-audio-choices">
            <button
              type="button"
              aria-pressed={!options.muted}
              onClick={() => update({ muted: false })}
            >
              Enable sound
            </button>
            <button
              type="button"
              aria-pressed={options.muted}
              onClick={() => update({ muted: true })}
            >
              Enter silently
            </button>
          </div>
          {(["music", "effects"] as const).map((field) => (
            <label key={field}>
              <span>
                {field === "music" ? "Background music" : "Sound effects"}
              </span>
              <span aria-hidden="true">{options[field]}%</span>
              <input
                type="range"
                min="0"
                max="100"
                value={options[field]}
                aria-valuetext={options[field] + "%"}
                onChange={(e) => update({ [field]: +e.target.value })}
              />
            </label>
          ))}
          {unavailable && (
            <small role="status">
              Music unavailable. You can continue in silence or with effects.
            </small>
          )}
          <label>
            Graphics quality
            <select
              value={options.quality}
              onChange={(e) =>
                update({ quality: e.target.value as Preference })
              }
            >
              <option value="auto">Automatic</option>
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="performance">Performance</option>
            </select>
          </label>
          <small>
            Using {current} quality. System motion preferences apply.
          </small>
        </section>
      )}
    </div>
  );
}
