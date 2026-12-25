import { lazy } from "react";
import { circlesConfigured } from "../circles";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { z } from "zod";
import { sound } from "../shared";
import { compare, localDay } from "./engine";

function Thread({ left, right }: { left: string; right: string }) {
  return (
    <div className="rd-join">
      <span>{left}</span>
      <svg
        aria-hidden="true"
        className="rd-thread"
        viewBox="0 0 200 64"
        fill="none"
        stroke="#ed5067"
        strokeWidth="2"
      >
        <path pathLength="1" d="M0 31C32 0 67 65 100 32S168 5 200 32" />
        <path pathLength="1" d="M200 32C166 62 132 0 100 32S32 63 0 31" />
      </svg>
      <span>{right}</span>
    </div>
  );
}

const person = z.object({
  name: z.string().trim().min(1).max(40).regex(/\p{L}/u),
  date: z.union([
    z.literal(""),
    z.iso.date().refine((v) => v <= localDay() && v >= "0001-01-01"),
  ]),
});

export function Connections() {
  const [error, setError] = useState("");
  const [reading, setReading] = useState<{
    result: ReturnType<typeof compare>;
    left: string;
    right: string;
  } | null>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const read = (i: number) =>
      person.safeParse({
        name: form.get("name" + i),
        date: form.get("date" + i),
      });
    const a = read(0),
      b = read(1);
    if (!a.success || !b.success) {
      setError(
        "Use names containing letters and valid birth dates up to today, or leave dates blank.",
      );
      return;
    }
    setError("");
    setReading({
      left: a.data.name,
      right: b.data.name,
      result: compare(a.data, b.data),
    });
    sound("magic");
  }
  return (
    <section className="page rd">
      <div className="eyebrow">Connections</div>
      <h1>Crush Compatibility</h1>
      <p>
        A playful numerology story. These scores cannot tell you how someone
        feels.
      </p>
      {reading ? (
        <section className="rd-panel rd-bond" aria-live="polite">
          <Thread left={reading.left} right={reading.right} />
          <div className="rd-enter">
            <div className="eyebrow">
              {reading.result.overall} / 100 · Entertainment score
            </div>
            <h2>{reading.result.title}</h2>
            {reading.result.scores.map(({ label, value }) => (
              <p key={label}>
                {label} <b>{value} / 100</b>
              </p>
            ))}
          </div>
          <button onClick={() => setReading(null)}>Compare again</button>
        </section>
      ) : (
        <form className="rd-panel rd-bond" onSubmit={submit}>
          <div className="rd-pair">
            {["First", "Second"].map((word, i) => (
              <fieldset key={i}>
                <legend className="eyebrow">{word} star</legend>
                <label>
                  Name
                  <input
                    name={"name" + i}
                    aria-label={word + " person’s name"}
                    required
                    autoComplete="off"
                    maxLength={40}
                  />
                </label>
                <label>
                  Birth date (optional)
                  <input
                    name={"date" + i}
                    aria-label={word + " birth date"}
                    type="date"
                    max={localDay()}
                    min="0001-01-01"
                  />
                </label>
              </fieldset>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="primary">Read our connection</button>
        </form>
      )}
      <Link className="rd-link" to="/zodiac">
        Compare zodiac signs
      </Link>
      <Link className="rd-link" to="/hidden">
        {circlesConfigured ? "Private circles" : "Secret Crush demo"}
      </Link>
    </section>
  );
}

const Live = lazy(() => import("./Circles"));
export function Hidden() {
  return circlesConfigured ? <Live /> : <Demo />;
}
function Demo() {
  const [choice, setChoice] = useState("");
  const [sealed, setSealed] = useState(false);
  const [consent, setConsent] = useState(false);
  const [blocked, setBlocked] = useState<string[]>([]);
  const mutual = sealed && choice === "Kabir";
  function reset() {
    setChoice("");
    setConsent(false);
    setBlocked([]);
    setSealed(false);
  }
  return (
    <section className="page rd">
      <div className="eyebrow">Secret Crush · Local demo only</div>
      <h1>The Hidden Connection</h1>
      <p>
        This single-device simulation uses fictional participants. No
        invitations, real accounts or private messages.
      </p>
      <section className="rd-panel rd-demo">
        <div
          className={"rd-seal" + (mutual ? " rd-open" : "")}
          aria-hidden="true"
        >
          {mutual ? <LockKeyholeOpen /> : <LockKeyhole />}
        </div>
        {sealed ? (
          <div role="status" className="rd-enter">
            {mutual ? (
              <>
                <Thread left="Diya" right={choice} />
                <h2>A mutual match</h2>
                <p>In this story, both stars chose each other.</p>
              </>
            ) : (
              <>
                <h2>Selection sealed</h2>
                <p>No mutual match to reveal.</p>
              </>
            )}
          </div>
        ) : (
          <>
            <p>
              You play Diya in an invitation-only circle. Each character has
              opted in. Only mutual matches open the envelope.
            </p>
            <label className="rd-agree">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />{" "}
              I agree to join this fictional circle
            </label>
            {consent && (
              <>
                {["Kabir", "Ishaan", "Rohan"].map((person) => {
                  const off = blocked.includes(person);
                  return (
                    <div className="rd-member" key={person}>
                      <button
                        disabled={off}
                        aria-pressed={choice === person}
                        onClick={() => setChoice(person)}
                      >
                        {person}
                      </button>
                      <button
                        aria-label={(off ? "Unblock " : "Block ") + person}
                        onClick={() => {
                          setBlocked(
                            off
                              ? blocked.filter((n) => n !== person)
                              : [...blocked, person],
                          );
                          if (choice === person) setChoice("");
                        }}
                      >
                        {off ? "Unblock" : "Block"}
                      </button>
                    </div>
                  );
                })}
                <button
                  className="primary"
                  disabled={!choice}
                  onClick={() => {
                    sound(choice === "Kabir" ? "magic" : "paper");
                    setSealed(true);
                  }}
                >
                  Seal my choice
                </button>
              </>
            )}
          </>
        )}
        {(consent || choice || blocked.length > 0) && (
          <button className="rd-reset" onClick={reset}>
            Leave & clear demo
          </button>
        )}
      </section>
    </section>
  );
}
