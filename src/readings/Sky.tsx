import { useEffect, useRef, useState } from "react";
import {
  Coffee,
  Feather,
  Flower2,
  Sunrise,
  Compass,
  MessageCircle,
  Music,
  BookOpen,
} from "lucide-react";
import { sound } from "../shared";
import { fortunes, spinTarget, pointer } from "./engine";

const motifs = [
  BookOpen,
  Music,
  Compass,
  MessageCircle,
  Coffee,
  Feather,
  Sunrise,
  Flower2,
];

function Engraving() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth=".8">
      {[207, 203, 188, 183, 145, 56, 50, 43].map((r) => (
        <circle key={r} cx="210" cy="210" r={r} />
      ))}
      {Array.from({ length: 144 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + i * 2.5 + " 210 210)"}
          d={i % 6 ? "M210 10v5" : "M210 8l2 7-2 4-2-4Z"}
        />
      ))}
      {[0, 30, 60, 90].map((d) => (
        <path
          key={d}
          d="M210 168l42 42-42 42-42-42Z"
          transform={"rotate(" + d + " 210 210)"}
        />
      ))}
      <circle cx="210" cy="210" r="25" fill="url(#rd-gem)" />
    </g>
  );
}
function Crystal() {
  return (
    <defs>
      <radialGradient id="rd-gem" cx=".35" cy=".3" r=".69">
        <stop stopColor="#fff4be" />
        <stop offset=".2" stopColor="#edc6ff" />
        <stop offset=".5" stopColor="#7040a0" />
        <stop offset=".86" stopColor="#200b31" />
        <stop offset="1" stopColor="#a687b0" />
      </radialGradient>
    </defs>
  );
}

export function Wheel() {
  const face = useRef<SVGSVGElement>(null);
  const angle = useRef(0);
  const frame = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [name, setName] = useState("");
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );
  function spin() {
    if (frame.current) return;
    const initial = angle.current,
      target = spinTarget(initial, Math.floor(Math.random() * fortunes.length));
    setSpinning(true);
    setWinner(null);
    const start = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prev = pointer(initial);
    function animate(now: number) {
      if (!face.current) return;
      const t = reduced ? 1 : Math.min(1, Math.max(0, now - start) / 5000);
      // Quintic smoothstep with a short acceleration and a long tail.
      const eased = 1 - (1 - t) ** 4 * (1 + 4 * t);
      const current = initial + (target - initial) * eased;
      face.current.style.transform = "rotate(" + current + "deg)";
      const under = pointer(current);
      if (under !== prev && !document.hidden && !reduced) sound("tick");
      prev = under;
      if (t < 1) frame.current = requestAnimationFrame(animate);
      else {
        angle.current = target % 360;
        frame.current = 0;
        setSpinning(false);
        setWinner(pointer(target));
        sound("magic");
      }
    }
    frame.current = requestAnimationFrame(animate);
  }
  return (
    <section className="page rd">
      <div className="eyebrow">Eight possibilities</div>
      <h1>Destiny Wheel</h1>
      <div className="rd-split">
        <div className={"rd-wheel" + (spinning ? " rd-lit" : "")}>
          <svg
            ref={face}
            viewBox="0 0 420 420"
            role="img"
            aria-label="Eight engraved fortunes with a pointer at the top"
          >
            <Crystal />
            <Engraving />
            {fortunes.map(([title], i) => {
              const Icon = motifs[i];
              return (
                <g key={title} transform={"rotate(" + i * 45 + " 210 210)"}>
                  <path
                    d="M140 41A183 183 0 0 1 280 41L231.43 158.26A56 56 0 0 0 188.57 158.26Z"
                    stroke="currentColor"
                    fill={
                      winner === i
                        ? "#b77c3f88"
                        : i % 2
                          ? "#d4af7710"
                          : "#7040a018"
                    }
                  />
                  <text x="210" y="54" fill="currentColor" textAnchor="middle">
                    {title}
                  </text>
                  <Icon x="193" y="83" width="34" height="34" strokeWidth={1} />
                  <path d="M210 123l3 10-3 12-3-12Z" fill="currentColor" />
                </g>
              );
            })}
          </svg>
          <i aria-hidden="true" />
        </div>
        <section className="rd-panel">
          <label>
            Your name (optional)
            <input
              autoComplete="off"
              value={name}
              maxLength={40}
              disabled={spinning}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button className="primary" disabled={spinning} onClick={spin}>
            {spinning
              ? "Spinning…"
              : winner === null
                ? "Spin the wheel"
                : "Spin again"}
          </button>
          <div aria-live="polite" className="rd-forecast">
            {winner !== null ? (
              <div className="rd-enter">
                <h2>{fortunes[winner][1]}</h2>
                <p>
                  {name.trim() && name.trim() + ", imagine this. "}
                  {fortunes[winner][2]}
                </p>
              </div>
            ) : (
              <p>
                The golden point marks your story. Each spin tells a little
                fictional tale.
              </p>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

const signs = [
  ["Aries", "bold and direct", "10,36 35,16 71,22 83,36"],
  ["Taurus", "steady and sensual", "9,9 42,30 50,46 62,31 92,14 62,31 78,54"],
  [
    "Gemini",
    "curious and talkative",
    "11,47 25,14 40,20 33,55 40,20 69,23 79,16 92,57 79,16 55,49",
  ],
  ["Cancer", "protective and tender", "17,49 47,33 58,11 47,33 70,40 88,54"],
  [
    "Leo",
    "warm and expressive",
    "12,42 52,42 61,19 77,9 89,22 77,33 79,52 52,42",
  ],
  [
    "Virgo",
    "precise and thoughtful",
    "14,35 34,54 54,31 37,13 54,31 73,39 89,13",
  ],
  ["Libra", "diplomatic and artful", "9,45 27,29 55,9 81,23 90,51 81,23 27,29"],
  [
    "Scorpio",
    "intense and loyal",
    "8,37 21,55 38,54 45,27 63,16 79,28 72,11 79,28 91,44",
  ],
  [
    "Sagittarius",
    "adventurous and frank",
    "10,29 32,18 49,9 68,24 86,21 81,45 68,24 63,51 31,48 32,18",
  ],
  ["Capricorn", "patient and ambitious", "9,11 43,27 87,15 60,52 31,42 9,11"],
  [
    "Aquarius",
    "independent and inventive",
    "8,46 19,22 38,37 47,11 68,29 79,17 92,43",
  ],
  [
    "Pisces",
    "dreamy and intuitive",
    "17,9 28,16 13,24 17,9 28,16 45,54 73,38 79,25 92,37 73,38",
  ],
];
const elements = [
  ["Fire", "speak first", "excitement", "dancing"],
  ["Earth", "choose words carefully", "steadiness", "cooking"],
  ["Air", "think aloud", "curiosity", "long debates"],
  ["Water", "listen for nuance", "tenderness", "music"],
];
function polar(i: number, radius = 118) {
  const a = (Math.PI * i) / 6;
  return [210 + radius * Math.sin(a), 210 - radius * Math.cos(a)];
}

export function Zodiac() {
  const [pair, setPair] = useState([0, 6]);
  const [active, setActive] = useState(0);
  const [a, b] = pair.map((i) => elements[i % 4]);
  function select(id: number) {
    setPair(pair.map((v, i) => (i === active ? id : v)));
    setActive(1 - active);
  }
  return (
    <section className="page rd">
      <div className="eyebrow">An elemental duet</div>
      <h1>Zodiac Compatibility</h1>
      <p>
        Choose a sign for {active === 0 ? "the first" : "the second"} star.
        Astrology cannot reliably assess a relationship scientifically.
      </p>
      <div className="rd-split">
        <div className="rd-wheel">
          <svg viewBox="0 0 420 420" aria-hidden="true">
            <Crystal />
            <g
              style={{
                transformOrigin: "center",
                transform: "rotate(" + pair[1 - active] * 30 + "deg)",
                transition: "transform .8s",
              }}
            >
              <Engraving />
            </g>
            {pair.map((v, i) => (
              <g
                key={i + "-" + v}
                className="rd-thread"
                fill="none"
                stroke="#f98898"
                strokeWidth="2"
              >
                <path
                  pathLength="1"
                  d={
                    "M210,210 Q" +
                    polar(v + (i ? 1 : -1), 84) +
                    " " +
                    polar(v, 135)
                  }
                />
              </g>
            ))}
          </svg>
          {signs.map(([name], i) => {
            const [x, y] = polar(i, 155);
            return (
              <button
                key={name}
                style={{ left: x / 4.2 + "%", top: y / 4.2 + "%" }}
                aria-label={name}
                title={name}
                aria-pressed={pair.includes(i)}
                onClick={() => select(i)}
              >
                {String.fromCodePoint(9800 + i)}︎
              </button>
            );
          })}
        </div>
        <section>
          <div className="rd-pair">
            {pair.map((id, i) => (
              <button
                key={i}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                <svg viewBox="0 0 100 64" aria-hidden="true">
                  <polyline
                    points={signs[id][2]}
                    stroke="currentColor"
                    fill="none"
                  />
                  {signs[id][2].split(" ").map((pt, j) => (
                    <circle
                      key={j}
                      cx={pt.split(",")[0]}
                      cy={pt.split(",")[1]}
                      r="2"
                      fill="#fff"
                    />
                  ))}
                </svg>
                <strong>
                  {signs[id][0]} · {elements[id % 4][0]}
                </strong>
                <span>{signs[id][1]}</span>
              </button>
            ))}
          </div>
          <div
            className="rd-reading rd-enter"
            key={pair.join("-")}
            aria-live="polite"
          >
            <p>
              <b>Communication</b> · You {a[1]}.{" "}
              {a === b ? "So might your companion." : "They may " + b[1] + "."}
            </p>
            <p>
              <b>Emotion</b> ·{" "}
              {a === b
                ? "A shared longing for " + a[2]
                : a[2] + " meets " + b[2]}
              .
            </p>
            <p>
              <b>Shared interests</b> · Try {a[3]}{" "}
              {a === b ? "somewhere new" : "and " + b[3]}.
            </p>
            <p>
              <b>Differences</b> ·{" "}
              {a === b
                ? "You may both prefer leading. Practise taking turns."
                : "What feels like " +
                  a[2] +
                  " to one may leave the other wishing for " +
                  b[2] +
                  "."}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
