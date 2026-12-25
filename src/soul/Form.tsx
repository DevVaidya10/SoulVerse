import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Coffee,
  Mic,
  Music,
  Gift,
  Clock,
  MessageCircle,
  Trees,
  MapPin,
  Headphones,
  Heart,
  Users,
  PartyPopper,
  Leaf,
  Compass,
  Smile,
  Flower,
  Stars,
  Zap,
} from "lucide-react";
import {
  identity,
  questions,
  suggestedPartner,
  suggestedTradition,
  type Reading,
} from "./engine";
import { regions } from "./names";
import { Sphere } from "./Art";

const icons = [
  Coffee,
  Mic,
  Music,
  Gift,
  Clock,
  MessageCircle,
  Trees,
  MapPin,
  Headphones,
  Heart,
  Users,
  PartyPopper,
  Leaf,
  Compass,
  Smile,
  Flower,
  Stars,
  Zap,
];
export default function Form({ submit }: { submit: (r: Reading) => void }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Reading>({
    name: "",
    date: "",
    category: "Any",
    region: "India",
    answers: questions.map(() => null),
  });
  const [error, setError] = useState("");
  const [chosen, setChosen] = useState(false);
  const suggestion = suggestedPartner(data.name);
  const needsChoice = step === 1 && !chosen && !suggestion;
  const last = step === questions.length + 1;
  const quiz = step - 2;
  function next() {
    if (needsChoice) return;
    if (!step) {
      const parsed = identity.safeParse(data);
      if (!parsed.success) {
        setError(parsed.error.issues[0].message);
        return;
      }
      setError("");
    }
    if (last) submit(data);
    else setStep(step + 1);
  }
  return (
    <div className="soul-entry page">
      <div className="soul-intro">
        <Sphere />
        <div className="eyebrow">Soulmate discovery</div>
        <h1>Follow the thread</h1>
        <p>
          Eight names. Three close connections.
          <br />
          One imagined love story.
        </p>
      </div>
      <form
        className="soul-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div className="soul-flex">
          <span className="eyebrow">
            {quiz < 0 ? "Your details" : "Optional reflections"}
          </span>
          <span>0{step + 1} / 08</span>
        </div>
        <div className="soul-progress">
          <i style={{ width: (step + 1) * 12.5 + "%" }} />
        </div>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h2 aria-live="polite">
            {step === 0
              ? "Who are you?"
              : step === 1
                ? "Who calls to you?"
                : questions[quiz][0]}
          </h2>
          {step === 0 ? (
            <>
              <label>
                Preferred name
                <input
                  required
                  autoComplete="off"
                  placeholder="Your name"
                  maxLength={60}
                  value={data.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setChosen(false);
                    setData({
                      ...data,
                      name,
                      region: suggestedTradition(name),
                      category: suggestedPartner(name) ?? "Any",
                    });
                  }}
                />
              </label>
              <label>
                Date of birth
                <input
                  required
                  type="date"
                  value={data.date}
                  onChange={(e) => setData({ ...data, date: e.target.value })}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <small>
                Your details stay in this tab. For entertainment only.
              </small>
            </>
          ) : step === 1 ? (
            <>
              <label>
                Partner name category
                <select
                  value={needsChoice ? "" : data.category}
                  onChange={(e) => {
                    setChosen(true);
                    setData({
                      ...data,
                      category: e.target.value as Reading["category"],
                    });
                  }}
                >
                  {needsChoice && (
                    <option disabled value="">
                      Choose a category
                    </option>
                  )}
                  {["Any", "Feminine", "Masculine", "Neutral"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <small>
                {needsChoice
                  ? "Which names would you like to see?"
                  : !chosen && suggestion
                    ? "Suggested from your first name. You can change this."
                    : "Your choice applies to all eight matches."}
              </small>
              <label>
                Name tradition · optional
                <select
                  value={data.region}
                  onChange={(e) =>
                    setData({
                      ...data,
                      region: e.target.value as Reading["region"],
                    })
                  }
                >
                  {["India", ...regions, "Any"].map((s) => (
                    <option key={s} value={s}>
                      {s === "Urdu"
                        ? "Urdu & Arabic"
                        : s === "India"
                          ? "Across India"
                          : s === "Any"
                            ? "All countries"
                            : s === "Southern"
                              ? "South Indian"
                              : s}
                    </option>
                  ))}
                </select>
              </label>
              <small>
                Answer six optional questions or go straight to your reading.
              </small>
            </>
          ) : (
            questions[quiz].slice(1).map((opt, i) => {
              const Icon = icons[quiz * 3 + i];
              return (
                <button
                  key={opt}
                  type="button"
                  className="soul-choice"
                  aria-pressed={data.answers[quiz] === i}
                  onClick={() =>
                    setData({
                      ...data,
                      answers: data.answers.map((a, j) =>
                        j === quiz ? (a === i ? null : i) : a,
                      ),
                    })
                  }
                >
                  <Icon size={20} />
                  {opt}
                </button>
              );
            })
          )}
        </motion.div>
        <button type="submit" className="primary" disabled={needsChoice}>
          {last
            ? "Begin reading"
            : quiz >= 0 && data.answers[quiz] === null
              ? "Skip question"
              : "Continue"}{" "}
          <ArrowRight size={17} />
        </button>
        {step > 0 && (
          <div className="soul-flex">
            <button type="button" onClick={() => setStep(step - 1)}>
              Back
            </button>
            {!last && (
              <button
                type="button"
                disabled={needsChoice}
                onClick={() => submit(data)}
              >
                Skip {step === 1 ? "quiz" : "remaining"}
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
