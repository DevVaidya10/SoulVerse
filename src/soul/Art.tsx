import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import {
  Bird,
  Compass,
  Eclipse,
  Flower2,
  Flame,
  MoonStar,
  Sun,
  Telescope,
} from "lucide-react";
import type { Match } from "./engine";

export function Sphere() {
  return (
    <div className="soul-orb" aria-hidden>
      <svg
        viewBox="0 0 300 300"
        fill="none"
        stroke="currentColor"
        strokeWidth=".65"
      >
        {[149, 145, 120, 116, 88, 80].map((r) => (
          <circle key={r} cx="150" cy="150" r={r} />
        ))}
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 5} 150 150)`}
            d={i % 6 ? "M150 4v5" : "M150 2v32"}
          />
        ))}
        {Array.from("♈♉♊♋♌♍♎♏♐♑♒♓", (s, i) => (
          <g key={s} transform={`rotate(${i * 30 + 15} 150 150)`}>
            <text
              x="150"
              y="24"
              fill="currentColor"
              stroke="none"
              textAnchor="middle"
            >
              {s}︎
            </text>
            <path d="M150 35l42 117-42 112-42-112Z" opacity=".5" />
            <circle cx="150" cy="39" r="2" fill="currentColor" />
          </g>
        ))}
      </svg>
      <div>
        <span>✦</span>
      </div>
    </div>
  );
}

export function Thread() {
  return (
    <svg
      aria-hidden
      className="soul-thread"
      viewBox="0 0 600 90"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        pathLength="1"
        stroke="#f65c7c"
        strokeWidth="2"
        d="M0 47 C75 112 201 -30 275 47 Q311 94 324 47 C343 -15 251 9 286 47 S500 105 600 47"
      />
    </svg>
  );
}

const emblems = [
  Sun,
  MoonStar,
  Flower2,
  Eclipse,
  Flame,
  Compass,
  Telescope,
  Bird,
];
function Counter({ value }: { value: number }) {
  const label = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const run = animate(0, value, {
      duration: 0.85,
      delay: 0.25,
      onUpdate: (n) => {
        if (label.current) label.current.textContent = String(Math.round(n));
      },
    });
    return () => run.stop();
  }, [value, reduce]);
  return <span ref={label}>{value}</span>;
}

export function Face({
  match,
  rank,
  show = true,
}: {
  match: Match;
  rank: number;
  show?: boolean;
}) {
  const Emblem = emblems[match.index];
  return (
    <span className="soul-face">
      <svg
        viewBox="0 0 150 230"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth=".65"
        preserveAspectRatio="none"
      >
        <rect x="6" y="6" width="138" height="218" rx="5" />
        <path d="M18 10H132L140 18V212L132 220H18L10 212V18Z" />
        <path d="M10 123V83A65 65 0 0 1 140 83V123M10 187Q75 246 140 187" />
        {Array.from({ length: 48 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 7.5} 75 80)`}
            d={i % 2 ? "M75 37v12" : "M75 24v28"}
          />
        ))}
        <circle cx="75" cy="80" r="30" />
      </svg>
      <Emblem size="28%" strokeWidth={1} />
      <strong
        style={{ fontSize: Math.min(16, 143 / match.name.length) + "cqw" }}
      >
        {match.name}
      </strong>
      <span>{show ? <Counter value={match.score} /> : 0}%</span>
      <small>{["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][rank]}</small>
    </span>
  );
}
