import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { Back, sound } from "../shared";
import { discover, type Match } from "./engine";
import { Face, Sphere, Thread } from "./Art";
import Form from "./Form";
import Story from "./Story";
import "./soul.css";

const messages = [
  "Reading the patterns of your name…",
  "Exploring your birth constellation…",
  "Unravelling the threads of possibility…",
  "Eight connections are emerging…",
];
function Ritual({ next }: { next: () => void }) {
  const [msg, setMsg] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => (msg < 3 ? setMsg(msg + 1) : next()), 1000);
    return () => clearTimeout(timer);
  }, [msg, next]);
  return (
    <div className="soul-stage soul-ritual">
      <div className="soul-constellation">
        <svg viewBox="0 0 400 400" aria-hidden>
          <path
            d="M3 40L68 15L370 75L390 290L200 390L25 340L68 15L390 290L25 340L370 75L200 390Z"
            pathLength="1"
            fill="none"
            stroke="currentColor"
          />
        </svg>
        <Sphere />
        {Array.from("123456789", (n, i) => (
          <span
            key={i}
            style={{
              left: 50 + 45 * Math.cos(i * 0.698) + "%",
              top: 50 + 45 * Math.sin(i * 0.698) + "%",
              animationDelay: i * 0.15 + "s",
            }}
          >
            {n}
          </span>
        ))}
      </div>
      <h1>Reading your destiny</h1>
      <p key={msg}>{messages[msg]}</p>
      <button onClick={next}>Skip animation</button>
    </div>
  );
}
function Deck({
  matches,
  user,
  reset,
}: {
  matches: Match[];
  user: string;
  reset: () => void;
}) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(reduced ? 2 : 1);
  const [flips, setFlips] = useState<number[]>([]);
  const pointer = useRef(0);
  const complete = flips.length === 8;
  const top = matches[0];
  const intro = stage === 4;
  const final = stage >= 4;
  const lineup =
    stage === 2
      ? [...matches].sort((a, b) => a.index - b.index)
      : stage === 3
        ? [matches[1], top, matches[2]]
        : [top];
  function go(n: number) {
    setStage(n);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function flip(index: number) {
    if (stage !== 2 || flips.includes(index)) return;
    sound("flip");
    setFlips((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }
  useEffect(() => {
    if (!intro) return;
    const chime = setTimeout(() => sound("reveal"), reduced ? 0 : 1500);
    const end = setTimeout(() => setStage(5), reduced ? 10 : 3300);
    return () => {
      clearTimeout(chime);
      clearTimeout(end);
    };
  }, [intro, reduced]);
  if (stage === 1) return <Ritual next={() => go(2)} />;
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className={"soul-stage soul-stage-" + stage}>
          <div className="eyebrow">
            {stage === 2
              ? "II · Turn each card"
              : stage === 3
                ? "III · The closest threads"
                : "IV · The Golden Thread"}
          </div>
          <h1 aria-live="polite">
            {stage === 2
              ? "Eight possible connections"
              : stage === 3
                ? "The chosen three"
                : intro
                  ? "Two paths converge"
                  : top.name}
          </h1>
          <p>
            {stage === 2
              ? "Tap, swipe or press Enter. Scores are fictional."
              : stage === 3
                ? "One golden thread leads to the heart of your story."
                : "Your strongest imagined connection."}
          </p>
          <div className="soul-lineup">
            {final && (
              <>
                <div className="soul-halo" aria-hidden="true" />
                <div className="soul-duet">
                  <span>{user}</span>
                  <Thread />
                  <span>{top.name}</span>
                </div>
                {intro && (
                  <div className="soul-dust" aria-hidden>
                    {Array.from({ length: 32 }, (_, i) => (
                      <motion.i
                        key={i}
                        initial={{
                          x: Math.cos(i) * 300,
                          y: Math.sin(i) * 260,
                          opacity: 0,
                        }}
                        animate={{
                          x: Math.cos(i) * 87,
                          y: Math.sin(i) * 123,
                          opacity: [0, 1, 0],
                        }}
                        transition={{ delay: 0.5 + i * 0.035, duration: 1.75 }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
            <AnimatePresence>
              {lineup.map((match, i) => {
                const rank = matches.indexOf(match);
                const up = flips.includes(match.index);
                const label = up
                  ? match.name + ", " + match.score + "%"
                  : "Reveal card " + (i + 1);
                return (
                  <motion.div
                    key={match.name}
                    layoutId={reduced ? undefined : match.name}
                    className={"soul-card soul-rank-" + rank}
                    initial={
                      !reduced && stage === 2
                        ? { opacity: 0, y: 28, rotate: -4 }
                        : false
                    }
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{
                      duration: reduced ? 0 : 0.5,
                      delay: !reduced && stage === 2 ? i * 0.055 : 0,
                      layout: { duration: 0.85, type: "spring", bounce: 0.12 },
                    }}
                    exit={
                      reduced
                        ? { opacity: 0, transition: { duration: 0 } }
                        : { opacity: 0, scale: 0.6 }
                    }
                  >
                    <button
                      className={"soul-turn" + (up ? " up" : "")}
                      aria-label={label}
                      aria-disabled={up}
                      tabIndex={up ? -1 : 0}
                      onClick={() => flip(match.index)}
                      onPointerDown={(e) => {
                        pointer.current = e.clientX;
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerUp={(e) => {
                        if (Math.abs(e.clientX - pointer.current) > 35)
                          flip(match.index);
                      }}
                    >
                      {stage === 2 && (!reduced || !up) && (
                        <span className="soul-back">
                          <Back />
                          <small>{i + 1}</small>
                        </span>
                      )}
                      <Face match={match} rank={rank} show={up} />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          <div className="soul-controls">
            {stage === 2 &&
              (!complete ? (
                <button
                  className="primary"
                  onClick={() => {
                    sound("flip");
                    setFlips(matches.map((m) => m.index));
                  }}
                >
                  Reveal all
                </button>
              ) : (
                <button className="primary" onClick={() => go(3)}>
                  See the chosen three
                </button>
              ))}
            {stage === 3 && (
              <button className="primary" onClick={() => go(4)}>
                Reveal my soulmate
              </button>
            )}
            {intro && <button onClick={() => go(5)}>Skip reveal</button>}
            {stage === 5 && (
              <>
                <button onClick={() => go(4)}>Replay reveal</button>
                <button
                  className="primary"
                  onClick={() =>
                    document.getElementById("story")?.scrollIntoView({
                      behavior: reduced ? "instant" : "smooth",
                    })
                  }
                >
                  Read our story ↓
                </button>
              </>
            )}
          </div>
        </div>
        {stage === 5 && <Story user={user} matches={matches} reset={reset} />}
      </LayoutGroup>
    </MotionConfig>
  );
}

export default function Soul() {
  const [session, setSession] = useState<{
    user: string;
    matches: Match[];
  } | null>(null);
  function reset() {
    setSession(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <div className="soul">
      {session ? (
        <Deck {...session} reset={reset} />
      ) : (
        <Form
          submit={(r) => {
            setSession({ user: r.name.trim(), matches: discover(r) });
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      )}
    </div>
  );
}
