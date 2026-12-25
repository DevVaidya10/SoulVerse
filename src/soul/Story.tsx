import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Share, sound } from "../shared";
import { randomStream, type Match } from "./engine";
import { Thread } from "./Art";

const encounters = [
  [
    "at a rooftop café",
    "you both reach for the only charging point",
    "How much battery have you got left?",
    "Two percent. But I can make a very convincing case for going first.",
    "you stay for another cold coffee long after both phones are charged",
    "the little smile when you offered me the socket",
  ],
  [
    "at a Sunday book market",
    "you reach for the same second-hand novel",
    "Should we toss a coin?",
    "Or you read it first and tell me if it’s worth the wait.",
    "a second copy turns up just as you exchange numbers",
    "the old train ticket tucked between the pages",
  ],
  [
    "on a neighbour’s terrace",
    "a stray kite lands between you",
    "Can you get it back up there?",
    "Only if you hold the reel.",
    "half the building starts cheering when it finally takes off",
    "the blue kite against the sky",
  ],
  [
    "at a college fest",
    "the mic cuts out halfway through a song",
    "You know the next line, right?",
    "Only if you sing it with me.",
    "the crowd finishes the song without a mic",
    "the two of us getting the same line wrong",
  ],
  [
    "under a shop awning",
    "the first monsoon shower brings traffic to a standstill",
    "Think it’ll stop in five minutes?",
    "That’s what I said twenty minutes ago.",
    "you keep talking even after the rain stops",
    "the smell of wet earth",
  ],
  [
    "at a friend’s sangeet",
    "you both turn left when everyone else turns right",
    "Did you miss rehearsal too?",
    "I was there for all three, actually.",
    "the two of you make up a step of your own",
    "the sound of us laughing over the dhol",
  ],
  [
    "at an indie gig",
    "you both recognise the song from the first two notes",
    "Wait, you know this one too?",
    "I came all this way for this one song.",
    "you end up trading playlists on the way out",
    "the whole crowd singing the last line",
  ],
];
const dialogue = [
  ["Kitni battery bachi hai?", "Do percent. Pehle meri baari, please?"],
  ["Toss karein?", "Pehle tum padh lo. Phir milke review dena."],
  ["Phir se uda sakte hain?", "Tum charkhi sambhalo, baaki mera kaam."],
  ["Agli line yaad hai?", "Tum saath gaaoge toh shayad."],
  [
    "Paanch minute mein ruk jaayegi?",
    "Bees minute pehle mujhe bhi yahi laga tha.",
  ],
  ["Tumne bhi rehearsal miss ki?", "Teeno attend ki thi. Ab socho!"],
  ["Tumhe bhi yeh gaana pata hai?", "Isi ke liye toh itni door se aana pada."],
];
const places = [
  "rooftop café",
  "Sunday book market",
  "pados ki chhat",
  "college fest",
  "baarish se bachne ke liye ek dukaan ke bahar",
  "ek dost ke sangeet",
  "indie gig",
];
function weave(user: string, top: Match, hindi: boolean) {
  const roll = randomStream("story|" + top.seed);
  const pick = <T,>(items: T[]) => items[roll(items.length)];
  const [where, begin, question, reply, end, echo] =
    top.meetingChoice == null
      ? pick(encounters)
      : encounters[[0, 6, 3][top.meetingChoice]];
  const scene = encounters.findIndex((row) => row[0] === where);
  const initiator = roll(2) ? top.name + " asks" : "You ask";
  const quote = hindi
    ? pick([
        "Tumse milne ke baad, ghar ka lamba raasta bhi chhota lagta hai.",
        "Mujhe woh pal yaad hai jab baat khatam ho gayi thi, par kisi ko jaana nahi tha.",
        "Har roz ki chhoti si baat, tumhare saath kahaani ban gayi.",
      ])
    : pick([
        "Even in a city of a million lights, I would know yours.",
        "What if the long way home was how we found each other?",
        "The world kept moving. We stayed for one more story.",
      ]);
  const timeline = [
    "It begins " + where + ".",
    pick([
      "A borrowed book becomes a reason to meet again.",
      "A funny photograph turns into a week of messages.",
      "A song finds its way into both your playlists.",
    ]),
    pick([
      "You trade stories about summer holidays at your grandparents’ homes.",
      "You talk about the places you would go if time stood still.",
      "Over tea, you share a dream you usually keep quiet.",
    ]),
    "For a first date, " + top.name + " suggests " + top.outing + ".",
    pick([
      "Under a sky full of clouds, you name imaginary stars.",
      "During a power cut, you take dinner up to the terrace and stay long after the lights come back.",
      "You walk three lanes in the rain for bhutta, then argue over who gets the extra nimbu.",
    ]),
    pick([
      "Perhaps a kitchen with herbs on the sill and room for two.",
      "Perhaps a shoebox full of tickets from a dozen different cities.",
      "One day you might go back to that first meeting place together.",
    ]),
  ];
  if (top.affection != null)
    timeline[2] = [
      top.name + " remembers your big day and sends a tiny good-luck doodle.",
      "A ten-minute call lasts until both of you can hear the morning birds.",
      top.name +
        " says, “I’ve started saving the best part of my day to tell you.”",
    ][top.affection];
  if (top.pace != null)
    timeline[1] = [
      "Weeks of exchanging song recommendations pass before either of you suggests meeting again.",
      "One unplanned free afternoon becomes a second meeting.",
      "The first message arrives before you even reach home. “Same time tomorrow?”",
    ][top.pace];
  if (hindi) {
    timeline[0] = "Pehli mulaqat — " + places[scene] + ".";
    timeline[1] = [
      "Dheere dheere, roz ek gaana share karna aadat ban jaata hai.",
      "Ek khaali shaam milti hai aur achanak doosri mulaqat ka plan ban jaata hai.",
      "Ghar pahunchne se pehle hi message aa jaata hai. “Kal phir milein?”",
    ][top.pace ?? 1];
    timeline[2] = [
      "Ek chhota sa note milta hai. “Aaj ka din tumhara hai.”",
      "Das minute ki call kab subah tak chalti hai, pata hi nahi chalta.",
      "Pehli baar dil ki baat nikalti hai. “Ab din ki har achhi baat pehle tumhe batani hoti hai.”",
    ][top.affection ?? 1];
    timeline[3] =
      top.name +
      " ka plan — " +
      [
        "sheher ki sabse achhi pani puri ki talaash.",
        "jheel ke kinaare sunset walk.",
        "ek chhote se café mein live music.",
      ][top.dateChoice ?? 1];
    timeline[4] =
      "Baarish mein ek chhata aur do log. Dono ke kandhe phir bhi bheeg jaate hain.";
    timeline[5] = "Shayad kisi din, usi jagah par phir se milna ho.";
  }
  const paths = pick([
    "A stranger, still a chapter away. Somewhere two separate routines are about to change.",
    "Two circles of friends might overlap at a table with one spare chair.",
    "Perhaps a familiar face from an ordinary errand will come into focus.",
    "A new class or project could give two strangers a reason to linger.",
    "An unexpected friendship might take a slow turn towards romance.",
  ]);
  const letter =
    pick([
      "I keep thinking of the day we met",
      "If I could keep one memory, it would be that moment",
      "I tried to draw the light from our first day",
    ]) +
    " " +
    where +
    ". I remember " +
    echo +
    ", and how easy it was to forget the time. " +
    pick([
      "Thank you for making ordinary days feel like somewhere I want to stay.",
      "I hope we never run out of questions for each other.",
      "There is a gentle kind of courage in letting someone see the unfinished parts. Thank you for that.",
    ]) +
    " " +
    pick([
      "Save a little of tomorrow for me.",
      "Let’s take the long way home again.",
      "I’ll bring the biscuits. You make the chai.",
    ]);
  return {
    where,
    begin,
    question: hindi ? dialogue[scene][0] : question,
    reply: hindi ? dialogue[scene][1] : reply,
    end,
    echo,
    initiator,
    quote,
    timeline,
    paths,
    letter:
      "Dear " +
      user +
      ", " +
      (hindi
        ? "Yaad hai woh pehli mulaqat? " +
          places[scene] +
          " aur woh pehli baat. Aaj bhi soch kar hansi aa jaati hai. " +
          pick([
            "Tumhare saath chup rehna bhi kitna aasaan hai.",
            "Din bhar mein kitni baar lagta hai ki yeh baat tumhe batani hai.",
          ]) +
          " Agli baar milenge toh thoda aur waqt lekar aana."
        : letter) +
      " — " +
      top.name,
  };
}
function Chapter({
  title,
  number,
  children,
}: {
  title: string;
  number: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px" }}
      transition={{ duration: 0.65 }}
    >
      <div className="eyebrow">✧　Chapter {number}　✧</div>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}
function Profile({ person: p }: { person: Match }) {
  return (
    <div className="soul-profile">
      <div className="eyebrow">
        {p.month} {p.day} · {p.star} · Initial {p.name[0]}
      </div>
      <h3>
        {p.name}, {p.archetype}
      </h3>
      <p>
        Drawn to {p.hobbies}, {p.name} {p.voice} and {p.romance}. An ideal date
        might be {p.outing}.
      </p>
      <p>
        Imagine sharing{" "}
        {p.shared.length
          ? p.shared.join(" · ").toLowerCase()
          : "a first try at " + p.hobbies}
        . Their gift is {p.strength}. You might need to make room for{" "}
        {p.difference}.
      </p>
    </div>
  );
}

export default function Story({
  matches,
  user,
  reset,
}: {
  matches: Match[];
  user: string;
  reset: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const top = matches[0],
    person = matches[selected];
  const [hindi, setHindi] = useState(false);
  const story = weave(user, top, hindi);
  return (
    <div className="soul-story page" id="story">
      <Chapter number="I" title="The Golden Thread">
        <div
          className="soul-language"
          role="group"
          aria-label="Story dialogue, timeline and letter"
        >
          <button aria-pressed={!hindi} onClick={() => setHindi(false)}>
            English
          </button>
          <button aria-pressed={hindi} onClick={() => setHindi(true)}>
            Hinglish
          </button>
        </div>
        <Thread />
        <blockquote>
          “{story.quote}”<br />— {top.name} to {user}
        </blockquote>
        <Share
          title={top.name + " · " + top.score + "%"}
          name={user}
          body={story.quote}
        />
      </Chapter>
      <Chapter number="II" title="The eight connections">
        <p>Choose a fictional profile to explore its symbolic score.</p>
        <div className="soul-picker">
          {matches.map((m, i) => (
            <button
              key={m.name}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              {m.name}
              <br />
              {m.score}%
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <Profile person={person} />
          {person.factors.map((f) => (
            <div className="soul-factor" key={f.label}>
              <span>{f.label}</span>
              <span>{f.pair}</span>
              <span>{f.value}/100</span>
            </div>
          ))}
          <small>
            Game points only. Nearby numbers, months and signs, and similar quiz
            choices score higher. Available weights are rescaled to 100%.
          </small>
        </div>
      </Chapter>
      <Chapter number="III" title="Who might they be?">
        <Profile person={top} />
      </Chapter>
      <Chapter number="IV" title="Your first encounter">
        <div className="soul-window" aria-hidden>
          <motion.svg
            viewBox="0 0 400 132"
            initial={{ y: 10 }}
            whileInView={{ y: 0 }}
            transition={{ duration: 2 }}
          >
            <circle fill="#f5d8ac" cx="202" cy="57" r="31" />
            <path fill="#47305c" d="M0 77Q55 4 180 73T400 38V132H0Z" />
            <path fill="#221531" d="M0 50Q95 120 240 77T400 82V132H0Z" />
            <path fill="#100b1c" d="M0 90Q150 140 400 72V132H0Z" />
            {Array.from({ length: 54 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 97) % 400}
                cy={(i * 83) % 130}
                r=".8"
                fill="#fde7ab"
              />
            ))}
          </motion.svg>
        </div>
        <p>
          {story.where[0].toUpperCase() + story.where.slice(1)}, {story.begin}.{" "}
          {story.initiator},
        </p>
        <blockquote>
          “{story.question}”<br />“{story.reply}”
        </blockquote>
        <p>
          What stays with you is {story.echo}, and the way {story.end}.
        </p>
      </Chapter>
      <Chapter number="V" title="Your love story">
        <ol>
          {story.timeline.map((line, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0.5 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <motion.i
                aria-hidden
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                transition={{ duration: 0.75 }}
              />
              <strong>
                {
                  [
                    "Meeting",
                    "Familiarity",
                    "Talking late",
                    "First date",
                    "A keepsake",
                    "Someday",
                  ][i]
                }
              </strong>
              {line}
            </motion.li>
          ))}
        </ol>
      </Chapter>
      <Chapter number="VI" title="Have your paths already crossed?">
        <p>{story.paths}</p>
      </Chapter>
      <Chapter number="VII" title="A letter from your future soulmate">
        <small>A fictional letter from {top.name}</small>
        {!open ? (
          <button
            onClick={() => {
              sound("paper");
              setOpen(true);
            }}
            className="soul-envelope"
          >
            <span className="soul-paper">
              <span>✦</span>Break the seal
            </span>
          </button>
        ) : (
          <>
            <div className="soul-letter">{story.letter}</div>
            <Share title="A fictional letter" body={story.letter} name={user} />
          </>
        )}
      </Chapter>
      <button className="primary" onClick={reset}>
        Start a new reading
      </button>
    </div>
  );
}
