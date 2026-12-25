import { expect, test } from "@playwright/test";

for (const mobile of [false, true])
  test(
    "Soulmate ritual " + (mobile ? "mobile" : "desktop"),
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      );
      await page.emulateMedia({
        reducedMotion: mobile ? "reduce" : "no-preference",
      });
      const shot = async (name: string) => {
        await page.waitForTimeout(mobile ? 380 : 1150);
        await page.screenshot({
          path: "evidence/soul-" + name + (mobile ? "-mobile" : "") + ".png",
        });
        expect(
          await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        ).toBe(true);
      };
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      await page.goto("/soulmate");
      await button("Continue").waitFor();
      await shot("form");
      await button("Continue").click();
      await expect(page.getByRole("alert")).toBeVisible();
      await page.getByLabel("Preferred name").fill("Amara");
      await page.getByLabel("Date of birth").fill("2001-02-17");
      await button("Continue").click();
      await expect(page.getByLabel("Partner name category")).toHaveValue(
        "Masculine",
      );
      if (mobile) await button("Skip quiz").click();
      else {
        await button("Continue").click();
        for (let i = 0; i < 6; i++) {
          await page.locator(".soul-choice").first().click();
          await button(i === 5 ? "Begin reading" : "Continue").click();
        }
        await shot("ritual");
        await button("Skip animation").click();
      }
      await expect(page.locator(".soul-turn")).toHaveCount(8);
      await shot("eight");
      await button("Reveal card 1").press("Enter");
      await expect(page.locator(".soul-turn.up")).toHaveCount(1);
      await button("Reveal all").click();
      await shot("flips");
      await button("See the chosen three").click();
      await expect(page.locator(".soul-turn")).toHaveCount(3);
      await shot("three");
      await button("Reveal my soulmate").click();
      await button("Replay reveal").waitFor();
      await expect(page.locator(".soul-turn")).toHaveCount(1);
      if (mobile) await expect(button("Replay reveal")).toBeInViewport();
      await expect(page.locator(".soul-back")).toHaveCount(0);
      await shot("ultimate");
      await button("Replay reveal").click();
      if (!mobile) await button("Skip reveal").click();
      await button("Read our story ↓").click();
      await shot("story");
      if (!mobile)
        await expect(
          page.getByText(/At a rooftop café/).first(),
        ).toBeAttached();
      await page.locator(".soul-picker button").last().click();
      await page.locator(".soul-envelope").click();
      await expect(page.locator(".soul-letter")).toContainText("Dear Amara");
      if (mobile) {
        for (const [i, label] of ["match", "letter"].entries()) {
          const container = page.locator(".sv-share").nth(i);
          await expect(container.locator(".sv-print")).not.toContainText(
            "Amara",
          );
          const file = page.waitForEvent("download");
          await container
            .getByRole("button", { name: "Download image" })
            .click();
          await (await file).saveAs("evidence/" + label + "-export.png");
        }
      }
      await button("Hinglish").click();
      await expect(page.locator(".soul-letter")).toContainText("Yaad hai");
      await button("English").click();
      await expect(page.locator(".soul-letter")).not.toContainText("Yaad hai");
      await button("Start a new reading").click();
      await expect(page.getByLabel("Preferred name")).toHaveValue("");
      expect(errors).toEqual([]);
    },
  );

test("partner defaults follow edits and allow an explicit choice", async ({
  page,
}) => {
  await page.goto("/soulmate");
  await page.getByLabel("Date of birth").fill("2001-02-17");
  const field = page.getByLabel("Partner name category");
  for (const [name, expected] of [
    ["Zahi", "Feminine"],
    ["Dev Sharma", "Feminine"],
    ["Priya", "Masculine"],
    ["Arya", ""],
  ]) {
    await page.getByLabel("Preferred name").fill(name);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(field).toHaveValue(expected);
    await expect(page.getByLabel(/Name tradition/)).toHaveValue(
      name === "Zahi" ? "Urdu" : "India",
    );
    if (expected)
      await page.getByRole("button", { name: "Back", exact: true }).click();
  }
  const skip = page.getByRole("button", { name: "Skip quiz" });
  await expect(skip).toBeDisabled();
  await field.selectOption("Any");
  await expect(skip).toBeEnabled();
});
