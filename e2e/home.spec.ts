import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1440, 900],
  [1366, 768],
  [768, 1024],
  [390, 844],
]) {
  test("Chamber " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      const metrics = { lcp: 0, shift: 0, long: 0, interaction: 0 };
      Object.assign(window, { metrics });
      for (const type of [
        "largest-contentful-paint",
        "layout-shift",
        "longtask",
        "event",
      ])
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (type === "largest-contentful-paint")
              metrics.lcp = entry.startTime;
            if (
              type === "layout-shift" &&
              "value" in entry &&
              "hadRecentInput" in entry &&
              !entry.hadRecentInput
            )
              metrics.shift += Number(entry.value);
            if (type === "longtask")
              metrics.long = Math.max(metrics.long, entry.duration);
            if (type === "event")
              metrics.interaction = Math.max(
                metrics.interaction,
                entry.duration,
              );
          }
        }).observe({
          type,
          buffered: true,
          durationThreshold: 16,
        } as PerformanceObserverInit);
    });
    await page.goto("/");
    const cta = page.getByRole("link", { name: "Reveal My Soulmate" });
    await expect(cta).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1700);
    await page.screenshot({ path: "evidence/home-" + width + ".png" });
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await expect(cta).toBeInViewport({ ratio: 1 });
    if (width < 1000) {
      const button = page.getByRole("button", { name: "Menu", exact: true });
      await button.click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: "evidence/menu-" + width + ".png" });
      await page.keyboard.press("Escape");
      await expect(button).toBeFocused();
    }
    await page.getByRole("button", { name: "Privacy & credits" }).click();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
    console.log(
      width,
      await page.evaluate(() => Reflect.get(window, "metrics")),
    );
    expect(errors).toEqual([]);
  });
}
