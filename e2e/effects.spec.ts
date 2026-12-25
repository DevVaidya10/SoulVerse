import { test, expect } from "@playwright/test";

test("sound on at first gesture, one looping source, controls and persistence", async ({
  page,
}) => {
  // Observe actual Web Audio playback, without replacing the decoder or audio engine.
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    const active = new Set<AudioBufferSourceNode>();
    Object.assign(window, { playingTracks: () => active.size });
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer && this.buffer.duration > 20) {
        active.add(this);
        this.addEventListener("ended", () => active.delete(this));
      }
      start.apply(this, args);
    };
  });
  const playing = () => page.evaluate<number>("window.playingTracks()");
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/assets/audio/")) requests.push(request.url());
  });
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Mute sound")).toBeVisible();
  expect(requests).toHaveLength(0);
  await page.getByRole("link", { name: "Reveal My Soulmate" }).click();
  await expect.poll(playing).toBe(1);
  await page.locator('header nav a[href="/daily"]').click();
  await expect(page).toHaveURL(/daily$/);
  await button("Sound and graphics").click();
  const music = page.getByRole("slider", { name: "Background music" });
  await music.press("ArrowRight");
  await expect(music).toHaveValue("21");
  await page.getByRole("slider", { name: "Sound effects" }).press("Home");
  await page.getByLabel("Graphics quality").selectOption("high");
  await expect(page.locator("html")).toHaveAttribute("data-quality", "high");
  await page.keyboard.press("Escape");
  await expect(button("Sound and graphics")).toBeFocused();
  expect(await playing()).toBe(1);
  await button("Mute sound").click();
  await expect.poll(playing).toBe(0);
  await button("Enable sound").click();
  await expect.poll(playing).toBe(1);
  expect(requests.filter((url) => url.endsWith("thread.mp3"))).toHaveLength(1);
  await page.reload();
  await button("Sound and graphics").click();
  await expect(music).toHaveValue("21");
  await expect(page.getByRole("slider", { name: "Sound effects" })).toHaveValue(
    "0",
  );
  await expect(page.getByLabel("Graphics quality")).toHaveValue("high");
  await expect.poll(playing).toBe(1);
  await page.keyboard.press("Escape");
  await button("Clear My Data").click();
  await expect(page).toHaveURL(/\/$/);
  expect(
    await page.evaluate(() => localStorage.getItem("soulverse.settings.v1")),
  ).toBeNull();
});

test("system motion preference and narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Sound and graphics" }).click();
  await page.getByLabel("Graphics quality").selectOption("high");
  await expect(page.locator("html")).toHaveAttribute(
    "data-quality",
    "performance",
  );
  await expect(page.locator("#sv-options")).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: "evidence/mobile-settings.png" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-quality", "high");
});

test("first click can mute and the preference survives reload", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("thread.mp3")) requests.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Mute sound" }).click();
  await page.reload();
  await page.getByRole("link", { name: "Reveal My Soulmate" }).click();
  await expect(
    page.getByRole("button", { name: "Enable sound" }),
  ).toBeVisible();
  expect(requests).toHaveLength(0);
});
