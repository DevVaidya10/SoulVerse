import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { publicKey, projectURL } from "../circles";
import { sound } from "../shared";

const db = createClient(projectURL, publicKey, {
  auth: { persistSession: false, detectSessionInUrl: false },
});
const person = z.object({ alias: z.string(), tag: z.uuid() });
const circle = z.object({
  room: z.uuid(),
  alias: z.string(),
  host: z.boolean(),
  sealed: z.boolean(),
});
type Circle = z.infer<typeof circle>;
type Person = z.infer<typeof person>;
type Command =
  | "rooms"
  | "create"
  | "join"
  | "invite"
  | "members"
  | "pick"
  | "match"
  | "block"
  | "leave"
  | "erase";
async function request<T>(
  schema: z.ZodType<T>,
  command: Command,
  args: Record<string, unknown> = {},
) {
  const { data, error } = await db
    .rpc("soul_circle", { command, ...args })
    .abortSignal(AbortSignal.timeout(15000));
  if (error || data?.error)
    throw new Error(data?.error === "slow down" ? "limit" : "unavailable");
  return schema.parse(data);
}
const ok = z.object({ ok: z.literal(true) });
export default function Circles() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [signed, sign] = useState(false);
  const [busy, wait] = useState(false);
  const [message, say] = useState("");
  const [rooms, setRooms] = useState<Circle[]>([]);
  const [room, select] = useState<Circle>();
  const [members, setMembers] = useState<Person[]>([]);
  const [match, reveal] = useState<Person | null>(null);
  const [ticket, invite] = useState("");
  const [choice, choose] = useState("");
  const [alias, setAlias] = useState("");
  const [token, setToken] = useState("");
  function clearRoom() {
    select(undefined);
    setMembers([]);
    reveal(null);
    invite("");
    choose("");
  }
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      sign(!!session);
      if (session && _event === "INITIAL_SESSION") void run(() => refresh());
      if (!session) {
        clearRoom();
        setRooms([]);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function run(job: () => Promise<void>) {
    if (busy) return;
    wait(true);
    say("");
    try {
      await job();
    } catch (e) {
      say(
        e instanceof Error && e.message === "limit"
          ? "Too many requests. Try again in a minute."
          : "Couldn’t complete that request. Check your connection, code or session and try again.",
      );
    } finally {
      wait(false);
    }
  }
  async function refresh(id?: string) {
    clearRoom();
    const list = await request(z.array(circle), "rooms");
    setRooms(list);
    const current = list.find((r) => r.room === id);
    if (!current) return;
    const params = { room: id };
    const people = await request(z.array(person), "members", params);
    const result = await request(
      z.object({ match: person.nullable() }),
      "match",
      params,
    );
    select(current);
    setMembers(people);
    reveal(result.match);
    if (result.match) sound("magic");
  }
  async function authenticate() {
    if (!sent) {
      const { error } = await db.auth.signInWithOtp({ email: email.trim() });
      if (error) throw error;
      setSent(true);
    } else {
      const { error } = await db.auth.verifyOtp({
        email: email.trim(),
        token: code.trim(),
        type: "email",
      });
      if (error) throw error;
      setCode("");
      setSent(false);
      setEmail("");
      await refresh();
    }
  }
  async function join() {
    const ticket = token.trim();
    if (ticket && !z.uuid().safeParse(ticket).success) {
      say("Enter the full invitation code.");
      return;
    }
    const result = await request(
      z.object({ room: z.uuid() }),
      ticket ? "join" : "create",
      { nickname: alias.trim(), consent: true, ticket: ticket || null },
    );
    setAlias("");
    setToken("");
    await refresh(result.room);
  }
  async function action(command: "pick" | "block" | "leave", chosen?: string) {
    if (!room) return;
    await request(ok, command, { room: room.room, chosen });
    if (command === "pick") sound("paper");
    await refresh(command === "leave" ? undefined : room.room);
  }
  return (
    <section className="page rd">
      <div className="eyebrow">Secret Crush · Private circles</div>
      <h1>The Hidden Connection</h1>
      <fieldset className="rd-panel sv-circle" disabled={busy} aria-busy={busy}>
        {!signed ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(authenticate);
            }}
          >
            <p>
              Verify your email to join a seven-day circle. Only mutual choices
              are revealed.
            </p>
            <label>
              Email address
              <input
                type="email"
                required
                readOnly={sent}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {sent && (
              <label>
                Code from your email
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6,10}"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            )}
            <small>
              Submitting sends your address to Supabase for sign-in and creates
              an account on your first visit.
            </small>
            <button className="primary">
              {sent ? "Verify code" : "Email me a code"}
            </button>
            {sent && (
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setCode("");
                }}
              >
                Change email or resend
              </button>
            )}
          </form>
        ) : (
          <>
            {!room ? (
              <>
                <h2>Your circles</h2>
                {rooms.map((r) => (
                  <button
                    key={r.room}
                    onClick={() => run(() => refresh(r.room))}
                  >
                    {r.alias} · {r.room.slice(0, 6)} {r.host ? "· Host" : ""}
                  </button>
                ))}
                <button onClick={() => run(() => refresh())}>
                  Refresh circles
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void run(join);
                  }}
                >
                  <label>
                    Circle alias
                    <input
                      required
                      maxLength={30}
                      pattern={".*\\S.*"}
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                    />
                  </label>
                  <label>
                    Invitation code · leave blank to host
                    <input
                      value={token}
                      autoComplete="off"
                      onChange={(e) => setToken(e.target.value)}
                    />
                  </label>
                  <label>
                    <input type="checkbox" required /> I agree to share this
                    alias with the circle and store my sealed choice on this
                    service.
                  </label>
                  <button className="primary">
                    {token.trim() ? "Join circle" : "Create circle"}
                  </button>
                </form>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Erase your memberships and close all circles you host? Your sign-in account will remain.",
                      )
                    )
                      void run(async () => {
                        await request(ok, "erase");
                        setRooms([]);
                        say("Circle data removed.");
                      });
                  }}
                >
                  Erase my circle data
                </button>
              </>
            ) : (
              <>
                <h2>
                  {room.alias} · {room.room.slice(0, 6)}
                </h2>
                {room.host && (
                  <>
                    <button
                      onClick={() =>
                        run(async () =>
                          invite(
                            (
                              await request(
                                z.object({ ticket: z.uuid() }),
                                "invite",
                                { room: room.room },
                              )
                            ).ticket,
                          ),
                        )
                      }
                    >
                      Generate invitation
                    </button>
                    {ticket && (
                      <label>
                        Share privately · one use within 24 hours
                        <input
                          readOnly
                          onFocus={(e) => e.target.select()}
                          value={ticket}
                        />
                      </label>
                    )}
                  </>
                )}
                {match ? (
                  <div className="rd-enter" role="status">
                    <div className="rd-seal rd-open" aria-hidden>
                      ✦
                    </div>
                    <h2>
                      {room.alias} &amp; {match.alias}
                    </h2>
                    A mutual match
                  </div>
                ) : (
                  <p>
                    {room.sealed
                      ? "Selection sealed. No mutual match to reveal."
                      : "Choose one person. A sealed choice is final for this membership."}
                  </p>
                )}
                {!members.length && <small>No available members yet.</small>}
                {members.map((p) => (
                  <div className="rd-member" key={p.tag}>
                    <button
                      disabled={room.sealed}
                      aria-pressed={choice === p.tag}
                      onClick={() => choose(p.tag)}
                    >
                      {p.alias}
                    </button>
                    <button
                      aria-label={"Block " + p.alias}
                      onClick={() => {
                        if (
                          confirm(
                            "Block this member for the rest of this membership?",
                          )
                        )
                          void run(() => action("block", p.tag));
                      }}
                    >
                      Block
                    </button>
                  </div>
                ))}
                {!room.sealed && (
                  <button
                    disabled={!choice}
                    className="primary"
                    onClick={() => run(() => action("pick", choice))}
                  >
                    Seal my choice
                  </button>
                )}
                <button onClick={() => run(() => refresh(room.room))}>
                  Refresh members and match
                </button>
                <button
                  onClick={() => {
                    clearRoom();
                    say("");
                  }}
                >
                  All circles
                </button>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        room.host
                          ? "Close this circle for everyone?"
                          : "Leave and remove your choice?",
                      )
                    )
                      void run(() => action("leave"));
                  }}
                >
                  {room.host ? "Close circle" : "Leave circle"}
                </button>
              </>
            )}
            <button
              onClick={() =>
                run(async () => {
                  const { error } = await db.auth.signOut({ scope: "local" });
                  if (error) throw error;
                })
              }
            >
              Sign out
            </button>
          </>
        )}
        <p role="status">{busy ? "Please wait…" : message}</p>
      </fieldset>
    </section>
  );
}
