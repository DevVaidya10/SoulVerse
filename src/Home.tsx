import { circlesConfigured } from "./circles";
import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  ChevronDown,
  Compass,
  ArrowUpRight,
  Orbit,
  Mail,
  SunMoon,
  Stars,
  HeartHandshake,
} from "lucide-react";
import { Back } from "./shared";

const journeys = [
  [
    "/soulmate",
    "Discover Your Soulmate",
    "Follow eight names to one fictional love story.",
    HeartHandshake,
  ],
  [
    "/oracle",
    "Interactive Tarot Reading",
    "Draw three cards for your past, present and possible future.",
    Stars,
  ],
  [
    "/wheel",
    "Destiny Wheel",
    "Turn the brass dial for a chance encounter.",
    Compass,
  ],
  [
    "/hidden",
    "The Hidden Connection",
    circlesConfigured
      ? "Join an invitation-only Secret Crush circle."
      : "Try a sealed exchange in our local Secret Crush demo.",
    Mail,
  ],
  [
    "/daily",
    "Daily Love Fortune",
    "A symbol, a colour and a question for today.",
    SunMoon,
  ],
  [
    "/zodiac",
    "Zodiac Compatibility",
    "Trace the line between two constellations.",
    Orbit,
  ],
  [
    "/connections",
    "Crush Compatibility",
    "Read the playful numerology of two names.",
    Sparkles,
  ],
] as const;

export default function Home() {
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = scene.current!;
    const visible = new IntersectionObserver(([e]) =>
      el.classList.toggle("asleep", !e.isIntersecting),
    );
    visible.observe(el);
    let disposed = false,
      clean = () => {};
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const enhance = () => {
      if (!media.matches)
        void Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("lenis"),
        ])
          .then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
            if (
              disposed ||
              media.matches ||
              document.documentElement.dataset.quality === "performance"
            )
              return;
            gsap.registerPlugin(ScrollTrigger);
            const ctx = gsap.context(() => {
              gsap.utils
                .toArray<HTMLElement>(".sv-journey")
                .forEach((target, i) =>
                  gsap.from(target, {
                    scrollTrigger: {
                      trigger: target,
                      start: "top 96%",
                      once: true,
                    },
                    y: 26,
                    x: i % 2 ? 12 : -12,
                    opacity: 0.2,
                    duration: 0.7,
                  }),
                );
            });
            const scroll = matchMedia("(pointer:fine)").matches
              ? new Lenis({
                  autoRaf: true,
                  lerp: 0.16,
                  prevent: (node) => !!node.closest("dialog"),
                })
              : null;
            clean = () => {
              ctx.revert();
              scroll?.destroy();
            };
          })
          .catch(() => {});
    };
    const trigger = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trigger.disconnect();
          enhance();
        }
      },
      { rootMargin: "0px 0px -1px" },
    );
    trigger.observe(document.getElementById("discover")!);
    return () => {
      trigger.disconnect();
      disposed = true;
      visible.disconnect();
      clean();
    };
  }, []);
  return (
    <>
      <section
        className="sv-hero"
        ref={scene}
        onPointerMove={(e) => {
          if (
            e.pointerType !== "mouse" ||
            document.documentElement.dataset.quality === "performance"
          )
            return;
          const scale =
            document.documentElement.dataset.quality === "high" ? 18 : 9;
          e.currentTarget.style.setProperty(
            "--dx",
            scale * (e.clientX / innerWidth - 0.5) + "px",
          );
          e.currentTarget.style.setProperty(
            "--dy",
            scale * (e.clientY / innerHeight - 0.5) + "px",
          );
        }}
      >
        <div className="sv-stars" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 61.73) % 100) + "%",
                top: ((i * i * 23.49) % 100) + "%",
                animationDelay: -i * 0.27 + "s",
              }}
            >
              {i % 9 ? "·" : "✦"}
            </i>
          ))}
        </div>
        <svg className="sv-sky" viewBox="0 0 600 500" aria-hidden="true">
          <path d="M0 119L55 58L124 81L170 45L225 52M55 58L82 19M326 451L421 406L463 462L546 440" />
          {[
            [55, 58],
            [124, 81],
            [170, 45],
            [421, 406],
            [463, 462],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2" />
          ))}
        </svg>
        <div className="sv-stage" aria-hidden="true">
          <picture>
            <source media="(max-width:720px)" srcSet="/chamber-small.webp" />
            <img
              src="/chamber.webp"
              width="1254"
              height="1254"
              fetchPriority="high"
              alt=""
              className="sv-orb"
            />
          </picture>
          <svg className="sv-ring" viewBox="0 0 400 400">
            <circle
              r="197"
              cx="200"
              cy="200"
              strokeDasharray="1 5"
              strokeWidth="4"
            />
            <circle r="191" cx="200" cy="200" strokeDasharray="50 10" />
          </svg>
          <div className="sv-light" />
          <div className="sv-float">
            <Back face={1} />
          </div>
          <div className="sv-float sun">
            <Back face={2} />
          </div>
        </div>
        <svg
          className="sv-thread"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M-20 28C220 160 267 -4 165 51S410 193 680 75S1023 135 1290 45Q1380 15 1460 50" />
        </svg>
        <div className="sv-copy">
          <div className="eyebrow">
            <span />
            ✦　The Oracle of Love　✦
            <span />
          </div>
          <h1>SOULVERSE</h1>
          <p className="sv-poem">
            Somewhere, someone is
            <br />
            written into your story.
          </p>
          <p className="sv-sub">
            Discover the name, personality and imagined destiny of the soul that
            might cross your path.
          </p>
          <div className="sv-actions">
            <Link
              className="primary"
              to="/soulmate"
              onPointerMove={(e) => {
                if (
                  e.pointerType !== "mouse" ||
                  document.documentElement.dataset.quality === "performance"
                )
                  return;
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.translate = [
                  (e.clientX - rect.left - rect.width / 2) * 0.045 + "px",
                  (e.clientY - rect.top - rect.height / 2) * 0.13 + "px",
                ].join(" ");
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.translate = "";
              }}
            >
              <Sparkles size={19} /> Reveal My Soulmate
            </Link>
            <Link to="/oracle">
              <span>☾</span> Enter the Oracle
            </Link>
          </div>
        </div>
        <a className="sv-explore" href="#discover">
          Explore <ChevronDown size={17} />
        </a>
      </section>
      <section className="page sv-discover" id="discover">
        <div className="eyebrow">
          ✦　Every soul has a story. Discover yours.　✦
        </div>
        <h2>The Mystical Oracle</h2>
        {journeys.map(([path, label, copy, Icon], i) => (
          <Link key={path} className="sv-journey" to={path}>
            <Icon />
            <div>
              <h3>{label}</h3>
              {copy}
            </div>
            {i === 1 && (
              <div className="mini-deck">
                <Back />
                <Back face={1} />
                <Back />
              </div>
            )}
            <ArrowUpRight />
          </Link>
        ))}
        <h2>How the reading works</h2>
        <p>
          We turn letters and dates into symbolic numbers, then use your choices
          to weave a repeatable story from fictional profiles. Scores are game
          points. Only you can decide what a connection means.
        </p>
      </section>
    </>
  );
}
