import { hinglish } from "./hinglish";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Asterisk,
  Bird,
  BookOpen,
  Castle,
  CloudSun,
  Crown,
  Eye,
  Feather,
  Flame,
  Flower2,
  Gem,
  Globe2,
  HandHeart,
  Infinity as Loop,
  KeyRound,
  Moon,
  Scale,
  Shell,
  Sparkles,
  Star,
  Sun,
  WandSparkles,
} from "lucide-react";
import { Back, Share, sound } from "../shared";
import { arcana, daily, localDay } from "./engine";

const symbols = [
  Feather,
  WandSparkles,
  Eye,
  Flower2,
  Crown,
  BookOpen,
  HandHeart,
  CloudSun,
  Loop,
  KeyRound,
  Asterisk,
  Scale,
  Bird,
  Shell,
  Gem,
  Flame,
  Castle,
  Star,
  Moon,
  Sun,
  Sparkles,
  Globe2,
];
const englishPeriods = ["Past", "Present", "Possible future"];
const hindiPeriods = ["Beeta kal", "Aaj", "Aane wala kal"];
const roman =
  "0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI".split(
    " ",
  );

function Illustration({ index }: { index: number }) {
  const Icon = symbols[index];
  return (
    <span className="rd-face" aria-hidden="true">
      <span>{roman[index]}</span>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth=".6"
      >
        {Array.from({ length: 48 }, (_, i) => (
          <path
            key={i}
            d={"M50 21V" + (i % 3 === 0 ? 1 : 9)}
            transform={"rotate(" + i * 7.5 + " 50 50)"}
          />
        ))}
        <circle cx="50" cy="50" r="26" />
        <circle cx="50" cy="50" r="38" />
        <Icon x={31} y={31} width={38} height={38} strokeWidth={1} />
      </svg>
      <span>{arcana[index][0]}</span>
    </span>
  );
}

function shuffle() {
  const ids = arcana.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, 7);
}

function TarotCard({
  index,
  pos,
  order,
  locked,
  draw,
  hindi,
}: {
  hindi: boolean;
  index: number;
  pos: number;
  order: number;
  locked: boolean;
  draw: () => void;
}) {
  const start = useRef<number | null>(null);
  const shown = order >= 0;
  const periods = hindi ? hindiPeriods : englishPeriods;
  return (
    <button
      type="button"
      className={"rd-tarot" + (shown ? " turned" : "")}
      style={{ "--i": pos - 3 } as CSSProperties}
      disabled={shown || locked}
      aria-label={
        shown
          ? periods[order] + ": " + arcana[index][0]
          : hindi
            ? "Card " + (pos + 1) + " chuno"
            : "Draw card " + (pos + 1)
      }
      onClick={draw}
      onPointerDown={(e) => {
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const dx = e.clientX - start.current;
        e.currentTarget.style.translate =
          Math.max(-32, Math.min(32, dx)) + "px";
      }}
      onPointerCancel={(e) => {
        start.current = null;
        e.currentTarget.style.translate = "";
      }}
      onPointerUp={(e) => {
        e.currentTarget.style.translate = "";
        if (start.current !== null && Math.abs(e.clientX - start.current) > 25)
          draw();
        start.current = null;
      }}
    >
      <span className="rd-pivot">
        <span className="rd-reverse">
          <Back />
        </span>
        <Illustration index={index} />
      </span>
      {shown && <small>{periods[order]}</small>}
    </button>
  );
}

export function Oracle() {
  const [hindi, setHindi] = useState(false);
  const periods = hindi ? hindiPeriods : englishPeriods;
  const [cards, setCards] = useState(shuffle);
  const [drawn, setDrawn] = useState<number[]>([]);
  const [spread, setSpread] = useState(0);
  const selection = useRef<number[]>([]);
  function draw(id: number) {
    if (selection.current.length >= 3 || selection.current.includes(id)) return;
    selection.current = [...selection.current, id];
    setDrawn(selection.current);
    sound("flip");
  }
  return (
    <section className="page rd">
      <div className="eyebrow">
        {hindi
          ? "Tarot · Teen cards ki kahaani"
          : "Tarot · A three-card reading"}
      </div>
      <h1>The Oracle</h1>
      <div role="group" aria-label="Language / Bhasha" className="rd-language">
        <button aria-pressed={!hindi} onClick={() => setHindi(false)}>
          English
        </button>
        <button aria-pressed={hindi} onClick={() => setHindi(true)}>
          Hinglish
        </button>
      </div>
      {hindi ? (
        <p lang="hi-Latn" aria-live="polite">
          {
            [
              "Pehla card chuno aur beete kal ki kisi yaad par gaur karo.",
              "Ab doosra card chuno aur aaj ki baat samjho.",
              "Teesra card chuno aur socho ki aage kya ho sakta hai.",
              "Teeno cards khul gaye! Neeche unka matlab padho.",
            ][drawn.length]
          }{" "}
          Yeh sirf maze ke liye hai. Isse future tay nahi hota.
        </p>
      ) : (
        <>
          <p aria-live="polite">
            {drawn.length < 3
              ? "Tap or swipe a card for your " +
                periods[drawn.length].toLowerCase() +
                "."
              : "Your spread is complete."}{" "}
            A fictional reflection.
          </p>
        </>
      )}
      <div key={spread} className="rd-table">
        {cards.map((id, i) => (
          <TarotCard
            key={id}
            hindi={hindi}
            index={id}
            pos={i}
            order={drawn.indexOf(id)}
            locked={drawn.length === 3}
            draw={() => draw(id)}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          sound("shuffle");
          selection.current = [];
          setCards(shuffle());
          setDrawn([]);
          setSpread((v) => v + 1);
        }}
      >
        {hindi ? "Cards phir se milao" : "Shuffle deck"}
      </button>
      <div className="rd-interpret" aria-live="polite">
        {drawn.map((id, i) => (
          <section key={id} className="rd-enter">
            <div className="eyebrow">{periods[i]}</div>
            <h3>{arcana[id][0]}</h3>
            {hindi ? (
              <div lang="hi-Latn">
                <strong>{hinglish[arcana[id][0]][0]}</strong>
                <p>{hinglish[arcana[id][0]][i + 1]}</p>
              </div>
            ) : (
              <p>
                {
                  [
                    "Think back to",
                    "Notice where you find",
                    "Picture a future shaped by",
                  ][i]
                }{" "}
                {arcana[id][1]}. {arcana[id][2]}
              </p>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}

export function Daily() {
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const refresh = () => setDay(localDay());
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const { message, card, reflection, color, number } = daily(day);
  const stamp = new Date(day + "T12:00:00").toLocaleDateString("en-GB", {
    dateStyle: "long",
  });
  return (
    <section className="page rd">
      <div className="eyebrow">{stamp}</div>
      <h1>Daily Love Fortune</h1>
      <section className="rd-panel rd-daily rd-enter">
        <div className="rd-phases" aria-hidden>
          ◯ ◐ ◒ ● ◓ ◑ ◯
        </div>
        <Illustration index={card} />
        <h2>{message}</h2>
        <div className="eyebrow">
          Lucky colour · {color} &nbsp; ✦ &nbsp; Number · {number}
        </div>
        <p>{reflection}</p>
        <p>Try this today — {arcana[card][2]}</p>
        <Share
          title={arcana[card][0]}
          body={[
            stamp,
            message,
            color + " · " + number,
            reflection,
            arcana[card][2],
          ].join("\n")}
        />
      </section>
    </section>
  );
}
