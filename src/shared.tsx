import { useState, useRef, useId } from "react";
import { Download, Copy, Share2, Link } from "lucide-react";
export { sound } from "./effects";

// A single SVG path keeps the rays from multiplying DOM nodes in large decks.
const rays = Array.from({ length: 32 }, (_, i) => {
  const theta = (i * Math.PI) / 16;
  const point = (x: number, y: number) =>
    [
      (60 + x * Math.cos(theta) - y * Math.sin(theta)).toFixed(2),
      (100 + x * Math.sin(theta) + y * Math.cos(theta)).toFixed(2),
    ].join(" ");
  return (
    "M" +
    point(-3, -34) +
    "L" +
    point(0, i % 4 ? -43 : -51) +
    "L" +
    point(3, -34)
  );
}).join("");
export function Back({ face = 0 }: { face?: number }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      viewBox="0 0 120 200"
      preserveAspectRatio="none"
      style={{ display: "block", borderRadius: 6 }}
    >
      <defs>
        <radialGradient id={id}>
          <stop stopColor={face === 2 ? "#8e4150" : "#593170"} />
          <stop offset="1" stopColor="#100c20" />
        </radialGradient>
      </defs>
      <rect width="120" height="200" rx="6" fill={"url(#" + id + ")"} />
      <g fill="none" stroke="#ebc582" strokeWidth=".65">
        <rect x="2" y="2" width="116" height="196" rx="5" />
        <rect x="5" y="5" width="110" height="190" rx="4" />
        <path d="M60 9Q60 30 110 30V170Q60 170 60 191Q60 170 10 170V30Q60 30 60 9Z" />
        {Array.from({ length: 4 }, (_, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (i % 2 ? 120 : 0) +
              " " +
              (i > 1 ? 200 : 0) +
              ") scale(" +
              (i % 2 ? -1 : 1) +
              " " +
              (i > 1 ? -1 : 1) +
              ")"
            }
          >
            <path d="M7 60Q34 14 7 7Q14 34 53 7M10 10L36 29M12 72Q30 50 60 44" />
            <circle cx="29" cy="19" r="4" />
            <path d="M20 35l3 6-3 6-3-6z" fill="#ebc582" />
          </g>
        ))}
        {[34, 38, 45, 48].map((r) => (
          <circle
            key={r}
            cx="60"
            cy="100"
            r={r}
            strokeDasharray={r === 45 ? "1 2" : ""}
          />
        ))}
        <path d={rays} />
        <path
          fill="#f5d69a"
          d="M60 23l2 10 6 2-6 2-2 10-2-10-6-2 6-2zM60 153l2 10 6 2-6 2-2 10-2-10-6-2 6-2z"
        />
        {face === 1 ? (
          <path
            fill="#f7d395"
            d="M68 74A28 28 0 1 0 86 111A24 24 0 0 1 68 74Z"
          />
        ) : face === 2 ? (
          <g>
            <circle cx="60" cy="100" r="24" fill="#ebc582" />
            <path
              stroke="#6c3447"
              d="M42 96q6 5 12 0m12 0q6 5 12 0M60 95l-3 10h5m-8 5q6 4 12 0"
            />
          </g>
        ) : (
          <>
            <path
              d="M60 68L65 94L92 100L65 106L60 132L55 106L28 100L55 94Z"
              fill="#ebc582"
            />
            <circle cx="60" cy="100" r="5" fill="#281332" />
          </>
        )}
      </g>
    </svg>
  );
}

export function Share({
  title,
  body,
  name,
}: {
  title: string;
  body: string;
  name?: string;
}) {
  const [hidden, hide] = useState(true),
    [message, set] = useState("");
  const card = useRef<HTMLDivElement>(null);
  const letter = name && body.startsWith("Dear " + name + ",");
  const content = letter && hidden ? body.slice(name.length + 6).trim() : body;
  const heading = (!letter && !hidden && name ? name + " ✧ " : "") + title;
  const text =
    heading + "\n" + content + "\nSoulVerse · For entertainment only";
  async function act(action: string) {
    try {
      if (action === "save") {
        set("Preparing image…");
        await document.fonts.ready;
        const { toPng } = await import("html-to-image");
        await card.current!.querySelector("img")?.decode();
        const a = document.createElement("a");
        a.href = await toPng(card.current!, {
          pixelRatio: 3,
          cacheBust: false,
        });
        a.download = "SoulVerse.png";
        a.click();
        set("Image ready");
      } else if (action === "share") {
        await navigator.share({ text });
        set("");
      } else {
        await navigator.clipboard.writeText(
          action === "link" ? location.origin : text,
        );
        set("Copied");
      }
    } catch {
      set("Action cancelled or unavailable in this browser.");
    }
  }
  return (
    <div className="sv-share">
      {name && (
        <label>
          <input
            type="checkbox"
            checked={hidden}
            onChange={() => hide(!hidden)}
          />{" "}
          Hide my name
        </label>
      )}
      <button onClick={() => act("save")}>
        <Download size={16} /> Download image
      </button>
      <button onClick={() => act("copy")}>
        <Copy size={16} /> Copy result
      </button>
      {typeof navigator.share === "function" && (
        <button onClick={() => act("share")}>
          <Share2 size={16} /> Share
        </button>
      )}
      <button onClick={() => act("link")}>
        <Link size={16} /> Copy link
      </button>
      <small role="status">{message}</small>
      <div
        style={{ position: "fixed", left: "-10000px", top: 0 }}
        aria-hidden="true"
      >
        <div
          ref={card}
          className={letter ? "sv-print letter-print" : "sv-print"}
          style={{ fontSize: letter ? (content.length > 390 ? 15 : 18) : 16 }}
        >
          <b>✦　S O U L V E R S E　✦</b>
          <div
            className="sv-medallion"
            style={letter ? { height: 58, width: 58 } : undefined}
          >
            <img
              src="/moon.svg"
              width="60"
              height="60"
              alt=""
              style={letter ? { width: 34, height: 34 } : undefined}
            />
          </div>
          <h2 style={{ fontSize: 28 }}>{heading}</h2>
          <div className={name && !letter ? "sv-inscription" : undefined}>
            {content}
          </div>
          <small>✧　For entertainment only　✧</small>
        </div>
      </div>
    </div>
  );
}
