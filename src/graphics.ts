export type Quality = "high" | "balanced" | "performance";
export type Preference = Quality | "auto";

export function startQuality(
  preference: Preference,
  cores: number,
  memory?: number,
): Quality {
  if (preference !== "auto") return preference;
  return (cores > 0 && cores <= 2) || (memory !== undefined && memory <= 2)
    ? "performance"
    : "balanced";
}

// Require three slow windows. Borderline samples preserve history, healthy ones clear it.
export function slowWindows(previous: number, fps: number) {
  if (fps < 38) return previous + 1;
  if (fps > 47) return 0;
  return previous;
}

export function observeQuality(
  preference: Preference,
  update: (value: Quality) => void,
) {
  const html = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const device = navigator as Navigator & { deviceMemory?: number };
  const initial = startQuality(
    preference,
    device.hardwareConcurrency,
    device.deviceMemory,
  );
  let frame = 0,
    count = 0,
    samples = 0,
    since = 0,
    downgraded = false;

  function measure(now: number) {
    count++;
    const elapsed = now - since;
    if (elapsed >= 1800) {
      samples = slowWindows(samples, (count * 1000) / elapsed);
      since = now;
      count = 0;
      if (samples >= 3) {
        // A session-long cooldown prevents oscillation. Manual choice always wins.
        downgraded = true;
        restart();
        return;
      }
    }
    frame = requestAnimationFrame(measure);
  }
  function restart() {
    cancelAnimationFrame(frame);
    const quality = downgraded || motion.matches ? "performance" : initial;
    html.dataset.quality = quality;
    html.dataset.paused = String(document.hidden);
    update(quality);
    if (
      preference === "auto" &&
      quality !== "performance" &&
      !document.hidden
    ) {
      samples = count = 0;
      since = performance.now();
      frame = requestAnimationFrame(measure);
    }
  }
  restart();
  document.addEventListener("visibilitychange", restart);
  motion.addEventListener("change", restart);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", restart);
    motion.removeEventListener("change", restart);
  };
}
