import { test, expect, type Page } from "@playwright/test";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

test("two isolated browsers verify, join, seal, match, block and erase", async ({
  browser,
}) => {
  const db = new PGlite();
  const host = await browser.newPage();
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  const button = (page: Page, name: string) =>
    page.getByRole("button", { name, exact: true });
  try {
    await db.exec(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;`);
    for (const file of ["001_hidden", "002_memberships"])
      await db.exec(
        readFileSync("supabase/migrations/" + file + ".sql", "utf8"),
      );
    await db.exec("set role authenticated");
    async function login(page: Page, n: number) {
      const id = "00000000-0000-4000-b000-00000000000" + n;
      const email = "player" + n + "@example.invalid";
      await db.exec("reset role");
      await db.query("insert into auth.users values($1,now())", [id]);
      await db.exec("set role authenticated");
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.port === "5218") return route.continue();
        if (url.origin !== "http://127.0.0.1:5219") return route.abort();
        const body = route.request().postDataJSON();
        let json: unknown = {};
        if (url.pathname === "/auth/v1/verify") {
          expect(body.token).toBe("123456");
          json = {
            user: { id, email },
            access_token: "local-test-session",
            refresh_token: "local-refresh",
            expires_in: 3600,
            token_type: "bearer",
          };
        } else if (url.pathname === "/rest/v1/rpc/soul_circle") {
          expect(route.request().headers().authorization).toBe(
            "Bearer local-test-session",
          );
          const args = [
            body.command,
            body.room ?? null,
            body.ticket ?? null,
            body.nickname ?? null,
            body.chosen ?? null,
            body.consent ?? false,
          ];
          json = await db.transaction(async (tx) => {
            await tx.query("select set_config('app.uid',$1,true)", [id]);
            return (
              await tx.query<{ result: unknown }>(
                "select public.soul_circle($1,$2,$3,$4,$5,$6) result",
                args,
              )
            ).rows[0].result;
          });
        }
        await route.fulfill({
          json,
          headers: { "access-control-allow-origin": "*" },
        });
      });
      page.on("dialog", (d) => d.accept());
      await page.goto("/hidden");
      await page.getByLabel("Email address").fill(email);
      await button(page, "Email me a code").click();
      await page.getByLabel("Code from your email").fill("123456");
      await button(page, "Verify code").click();
      await page.getByLabel("Circle alias").fill(n === 1 ? "Parth" : "Avni");
      await page.getByRole("checkbox").check();
    }
    await login(host, 1);
    await button(host, "Create circle").click();
    await button(host, "Generate invitation").click();
    const ticket = await host.getByLabel(/Share privately/).inputValue();
    await login(guest, 2);
    await guest.getByLabel(/Invitation code/).fill(ticket);
    await button(guest, "Join circle").click();
    await button(guest, "Parth").click();
    await button(guest, "Seal my choice").click();
    await expect(guest.getByText(/Selection sealed/)).toBeVisible();
    await button(host, "Refresh members and match").click();
    await expect(host.getByText("A mutual match")).toHaveCount(0);
    await button(host, "Avni").click();
    await button(host, "Seal my choice").click();
    await expect(host.getByText("Parth & Avni")).toBeVisible();
    await button(guest, "Refresh members and match").click();
    await expect(guest.getByText("Avni & Parth")).toBeVisible();
    await guest.waitForTimeout(950);
    await guest.screenshot({ path: "evidence/circles-mobile.png" });
    await button(guest, "Block Parth").click();
    await expect(guest.getByText("Avni & Parth")).toHaveCount(0);
    await button(host, "Refresh members and match").click();
    await expect(host.getByText(/Selection sealed/)).toBeVisible();
    await button(host, "All circles").click();
    await button(host, "Erase my circle data").click();
    await expect(host.getByText("Circle data removed.")).toBeVisible();
    await button(guest, "Refresh members and match").click();
    await expect(button(guest, "Create circle")).toBeVisible();
  } finally {
    await host.close();
    await guest.close();
    await db.close();
  }
});
