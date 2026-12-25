import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("failed music, return visits and local image export", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/thread.mp3", (route) => route.abort());
  await page.goto("/");

  await page.getByRole("button", { name: "Sound and graphics" }).click();
  await expect(page.getByText(/Music unavailable/)).toBeVisible();
  await page.keyboard.press("Escape");
  const cdp = await context.newCDPSession(page);
  for (let i = 0; i < 6; i++) {
    for (const path of ["/oracle", "/wheel", "/daily", "/"]) {
      await page.locator('header nav a[href="' + path + '"]').click();
      await expect(
        page.locator("main h1,main .rd-daily").first(),
      ).toBeAttached();
    }
    if (i % 2 === 1) {
      await cdp.send("HeapProfiler.collectGarbage");
      console.log(
        i + 1,
        await cdp.send("Runtime.getHeapUsage"),
        await cdp.send("Memory.getDOMCounters"),
      );
    }
  }
  await page.locator('header nav a[href="/daily"]').click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download image" }).click();
  const file = await pending;
  await file.saveAs("evidence/daily-export.png");
  const data = await readFile("evidence/daily-export.png");
  expect(data.readUInt32BE(16)).toBe(1080);
  expect(data.readUInt32BE(20)).toBeGreaterThanOrEqual(1920);
  await context.setOffline(true);
  await page.locator('header nav a[href="/wheel"]').click();
  await expect(
    page.getByRole("heading", { name: /Destiny Wheel/i }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
