import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "vitest";
import { readFileSync } from "node:fs";

test("sealed choices and membership isolation", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid')::uuid $$;`);
    await db.exec(readFileSync("supabase/migrations/001_hidden.sql", "utf8"));
    await db.exec(
      readFileSync("supabase/migrations/002_memberships.sql", "utf8"),
    );
    for (const user of [1, 2, 3, 4])
      await db.query("insert into auth.users values($1,$2)", [
        id(user),
        user === 4 ? null : new Date(),
      ]);
    await db.exec("set role anon");
    await expect(
      db.query("select public.soul_circle('create')"),
    ).rejects.toThrow(/permission/);
    await db.exec("set role authenticated");
    await expect(db.query("select * from soul_private.picks")).rejects.toThrow(
      /permission/,
    );
    function id(n: number) {
      return "00000000-0000-4000-b000-00000000000" + n;
    }
    async function rpc(
      n: number,
      cmd: string,
      room?: string,
      token?: string,
      chosen?: string,
      consent = true,
    ) {
      await db.query("select set_config('app.uid',$1,false)", [id(n)]);
      const q = await db.query<{ r: Record<string, string> }>(
        "select public.soul_circle($1,$2,$3,$4,$5,$6) r",
        [
          cmd,
          room ?? null,
          token ?? null,
          "person" + n,
          chosen ?? null,
          consent,
        ],
      );
      return q.rows[0].r;
    }
    expect((await rpc(4, "create")).error).toBeTruthy();
    const { room } = await rpc(1, "create");
    expect(room).toBeTruthy();
    expect(await rpc(1, "rooms")).toEqual([
      { room, alias: "person1", host: true, sealed: false },
    ]);
    expect(await rpc(3, "rooms")).toEqual([]);
    expect((await rpc(4, "rooms")).error).toBeTruthy();
    const expired = (await rpc(1, "invite", room)).ticket;
    await db.exec("reset role");
    await db.query(
      "update soul_private.invites set expires=now()-interval '1 day' where token=$1",
      [expired],
    );
    await db.exec("set role authenticated");
    expect((await rpc(2, "join", room, expired)).error).toBeTruthy();
    const { ticket } = await rpc(1, "invite", room);
    expect(
      (await rpc(2, "join", room, ticket, undefined, false)).error,
    ).toBeTruthy();
    expect(await rpc(2, "join", room, ticket)).toEqual({ room });
    expect((await rpc(3, "join", room, ticket)).error).toBeTruthy();
    expect((await rpc(3, "members", room)).error).toBeTruthy();
    const tag = async (n: number) =>
      ((await rpc(n, "members", room)) as unknown as { tag: string }[])[0].tag;
    const a = await tag(2),
      b = await tag(1);
    await rpc(1, "pick", room, undefined, b);
    for (const user of [1, 2])
      expect(await rpc(user, "match", room)).toEqual({ match: null });
    expect(await rpc(2, "rooms")).toEqual([
      { room, alias: "person2", host: false, sealed: false },
    ]);
    expect(await rpc(1, "rooms")).toEqual([
      { room, alias: "person1", host: true, sealed: true },
    ]);
    await rpc(2, "pick", room, undefined, a);
    expect(await rpc(1, "match", room)).toEqual({
      match: { alias: "person2", tag: b },
    });
    await rpc(1, "block", room, undefined, b);
    expect(await rpc(2, "match", room)).toEqual({ match: null });
    expect(await rpc(1, "rooms")).toEqual([
      { room, alias: "person1", host: true, sealed: true },
    ]);
    await rpc(1, "erase");
    expect((await rpc(2, "members", room)).error).toBeTruthy();
    for (let i = 0; i < 30; i++) await rpc(3, "members", room);
    expect(await rpc(3, "members", room)).toEqual({ error: "slow down" });
  } finally {
    await db.close();
  }
}, 60000);
