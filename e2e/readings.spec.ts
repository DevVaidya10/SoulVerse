import { test, expect, type Page } from "@playwright/test";

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (err) => errors.push(err.message));
});
test.afterEach(() => expect(errors).toEqual([]));

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBeTruthy();
  await page.screenshot({
    path: "evidence/" + name + ".png",
    animations: "disabled",
    fullPage: true,
  });
}
test("three-card spread, drag, keyboard, rapid draw and shuffle", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/oracle");
  const cards = page.locator(".rd-tarot");
  await expect(cards).toHaveCount(7);
  await cards.nth(0).focus();
  await page.keyboard.press("Enter");
  await cards.nth(1).hover();
  const pos = (await cards.nth(1).boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(pos.x + pos.width + 45, pos.y + pos.height / 2, {
    steps: 10,
  });
  await page.mouse.up();
  await expect(page.locator(".turned")).toHaveCount(2);
  await cards.evaluateAll((nodes) =>
    nodes.forEach((n) => (n as HTMLButtonElement).click()),
  );
  await expect(page.locator(".turned")).toHaveCount(3);
  await expect(page.locator(".rd-interpret section")).toHaveCount(3);
  await capture(page, "oracle");
  await page.getByRole("button", { name: "Shuffle deck" }).click();
  await expect(page.locator(".turned")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, "oracle-mobile");
});
test("wheel prevents overlap, stops twice and supports reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/wheel");
  const button = page.locator(".rd .primary");
  await page.locator(".rd input").fill("Meera");
  for (let i = 0; i < 2; i++) {
    await button.evaluate((el) => {
      (el as HTMLButtonElement).click();
      (el as HTMLButtonElement).click();
    });
    await expect(button).toBeDisabled();
    await expect(page.locator(".rd-forecast h2")).toBeVisible({
      timeout: 9000,
    });
    await expect(page.locator(".rd-forecast")).toContainText("Meera");
  }
  await capture(page, "wheel");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await button.click();
  await expect(button).toBeEnabled({ timeout: 1000 });
  await capture(page, "wheel-mobile");
});
test("daily card and download survive reload", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/daily");
  const message = await page.locator(".rd-daily>h2").innerText();
  await page.reload();
  await expect(page.locator(".rd-daily>h2")).toHaveText(message);
  await capture(page, "daily");
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download image/i }).click();
  expect((await pending).suggestedFilename()).toMatch(/\.png$/);
});
test("two-person comparison, zodiac traversal and local demo privacy", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/connections");
  const names = page.locator(".rd input:not([type=date])");
  await names.nth(0).fill("    ");
  await names.nth(1).fill("Riya");
  await page.locator(".rd .primary").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await names.nth(0).fill("Mira");
  await page.locator(".rd .primary").click();
  await expect(page.locator(".rd-join")).toContainText("Mira");
  expect(page.url()).not.toContain("Mira");
  await capture(page, "crush-mobile");
  await page.getByText("Compare zodiac signs").click();
  await page.getByRole("button", { name: "Taurus", exact: true }).click();
  await page.getByRole("button", { name: "Pisces", exact: true }).click();
  await expect(page.locator(".rd-pair")).toContainText("Taurus");
  await expect(page.locator(".rd-pair")).toContainText("Pisces");
  await capture(page, "zodiac-mobile");
  await page.goto("/hidden");
  await expect(page.getByText(/Local demo only/)).toBeVisible();
  await expect(page.locator(".rd-member")).toHaveCount(0);
  await page.locator(".rd-agree input").check();
  await page.getByRole("button", { name: "Block Rohan" }).click();
  await expect(
    page.getByRole("button", { name: "Rohan", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Ishaan", exact: true }).click();
  await capture(page, "secret-demo");
  await page.getByText("Seal my choice").click();
  await expect(page.getByText("Selection sealed")).toBeVisible();
  await expect(page.locator(".rd-demo")).not.toContainText("Ishaan");
  await page.getByText("Leave & clear demo").click();
  await page.locator(".rd-agree input").check();
  await page.getByRole("button", { name: "Kabir", exact: true }).click();
  await page.getByText("Seal my choice").click();
  await expect(page.getByText("A mutual match")).toBeVisible();
  await capture(page, "secret-match");
});

test("Oracle language switch keeps the draw and shuffle keeps Hinglish", async ({
  page,
}) => {
  await page.goto("/oracle");
  const cards = page.locator(".rd-tarot");
  const names = page.locator(".rd-interpret h3");
  await cards.first().click();
  const first = await names.first().innerText();
  await page.getByRole("button", { name: "Hinglish" }).click();
  await expect(names.first()).toHaveText(first);
  await expect(page.getByText(/Ab doosra card/)).toBeVisible();
  await cards.nth(1).click();
  await cards.nth(2).click();
  const spread = await names.allTextContents();
  await expect(page.locator(".rd-interpret strong")).toHaveCount(3);
  await expect(page.locator(".rd-interpret .eyebrow")).toHaveText([
    "Beeta kal",
    "Aaj",
    "Aane wala kal",
  ]);
  await page.getByRole("button", { name: "English" }).click();
  await expect(names).toHaveText(spread);
  await expect(page.locator(".rd-interpret .eyebrow")).toHaveText([
    "Past",
    "Present",
    "Possible future",
  ]);
  await page.getByRole("button", { name: "Hinglish" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, "oracle-hinglish");
  await page.getByRole("button", { name: "Cards phir se milao" }).click();
  await expect(names).toHaveCount(0);
  await expect(page.getByText(/Pehla card/)).toBeVisible();
});
