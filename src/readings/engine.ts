export const arcana = [
  [
    "The Fool",
    "a first step",
    "Say yes to an unfamiliar way of spending an afternoon.",
  ],
  [
    "The Magician",
    "creative courage",
    "Turn the idea you keep describing into one small invitation.",
  ],
  [
    "The High Priestess",
    "the quiet between words",
    "Allow a pause before you answer a tender question.",
  ],
  [
    "The Empress",
    "generosity",
    "Make something by hand for a person who makes you feel welcome.",
  ],
  [
    "The Emperor",
    "steady intentions",
    "A plan made together can leave room for spontaneity.",
  ],
  [
    "The Hierophant",
    "family rituals",
    "Choose a tradition you love and imagine making it your own.",
  ],
  [
    "The Lovers",
    "a choice made freely",
    "Name something you value in a friendship. Ask what matters to them.",
  ],
  [
    "The Chariot",
    "momentum",
    "Check that you both like the direction before picking up speed.",
  ],
  [
    "Strength",
    "gentle bravery",
    "Try being the first to say what you appreciate.",
  ],
  [
    "The Hermit",
    "a little solitude",
    "Take a walk alone and notice which details you want to share.",
  ],
  [
    "Wheel of Fortune",
    "unexpected turns",
    "What would you try if an afternoon suddenly opened up?",
  ],
  [
    "Justice",
    "a fair exchange",
    "Give another perspective as much time as your own.",
  ],
  [
    "The Hanged Man",
    "a change of perspective",
    "Imagine hearing your favourite story from the other side.",
  ],
  [
    "Death",
    "a chapter turning",
    "Let a tired routine give way to a fresh little ritual.",
  ],
  [
    "Temperance",
    "balance",
    "Find a rhythm that leaves space for two different needs.",
  ],
  [
    "The Devil",
    "a tempting distraction",
    "Put the screen aside for one whole conversation.",
  ],
  [
    "The Tower",
    "a surprising insight",
    "Ask an honest question about something you take for granted.",
  ],
  [
    "The Star",
    "a small hope",
    "Tell someone about a dream you rarely speak aloud.",
  ],
  [
    "The Moon",
    "a beautiful mystery",
    "Enjoy the unknown and leave room for a real answer.",
  ],
  [
    "The Sun",
    "uncomplicated delight",
    "Share one ordinary thing that made you laugh today.",
  ],
  [
    "Judgement",
    "an invitation to reflect",
    "Which small decision would you happily make again?",
  ],
  [
    "The World",
    "a circle closing",
    "Mark a little milestone with someone who was there at the start.",
  ],
];

export const fortunes = [
  [
    "Encounter",
    "An unexpected encounter",
    "At the Sunday book bazaar, you both reach for the same novel and agree to swap reviews.",
  ],
  [
    "Connection",
    "A new connection",
    "A friend introduces you to someone who knows every word to your favourite song.",
  ],
  [
    "Adventure",
    "A romantic adventure",
    "A detour takes you and a companion to a courtyard full of lanterns.",
  ],
  [
    "Dialogue",
    "A meaningful conversation",
    "A quick chai break turns into a long talk about the dreams you left in old school notebooks.",
  ],
  [
    "Familiarity",
    "A familiar face",
    "You finally learn the name of a regular at your favourite café, over a shared umbrella.",
  ],
  [
    "Admiration",
    "A note of admiration",
    "You tuck a compliment into a little paper crane and give it to someone you admire.",
  ],
  [
    "Beginnings",
    "A new beginning",
    "A class for beginners gives you two reasons to return. The pottery wheel is one of them.",
  ],
  [
    "Serenity",
    "A peaceful connection",
    "On a park bench after a monsoon shower, you meet someone who enjoys the quiet as much as you do.",
  ],
];

export function spinTarget(angle: number, index: number) {
  const sector = 360 / fortunes.length;
  return angle + 5 * 360 + ((360 - ((angle + sector * index) % 360)) % 360);
}

export function pointer(angle: number) {
  return (
    (fortunes.length -
      (Math.round((angle * fortunes.length) / 360) % fortunes.length)) %
    fortunes.length
  );
}

function seed(value: string) {
  let h = 17;
  for (const c of value) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return (h ^ (h >>> 16)) >>> 0;
}

export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}

export function daily(day: string) {
  const messages = [
    "Love can sound like a question asked twice, because the answer mattered.",
    "A new story might begin with a seat left open beside you.",
    "A shared joke is a tiny language two people build together.",
    "There is romance in remembering exactly how someone takes their tea.",
    "A generous silence can leave room for a braver sentence.",
    "An ordinary place feels different when you show it to someone for the first time.",
    "A little curiosity keeps even the oldest friendship full of firsts.",
    "Being understood sometimes begins with finding your own words.",
    "Some of the loveliest invitations take just a moment to offer.",
  ];
  const reflections = [
    "When do you find it easiest to be yourself?",
    "Whose company helps you notice small details?",
    "What does a good listener do for you?",
    "Where do you feel most welcome?",
    "Which shared memory feels like home?",
    "What kind gesture stayed with you this week?",
    "Which differences bring out your playful side?",
  ];
  const colors = [
    "Amethyst",
    "Rose",
    "Honey gold",
    "Ocean blue",
    "Pearl",
    "Sage",
    "Plum",
  ];
  const pick = <T>(list: T[], salt: string) =>
    list[seed(day + salt) % list.length];
  return {
    message: pick(messages, "voice"),
    reflection: pick(reflections, "journal"),
    color: pick(colors, "hue"),
    number: 1 + (seed(day) % 33),
    card: seed("moon" + day) % arcana.length,
  };
}

export type Person = { name: string; date: string };
function digitalRoot(s: string) {
  let total = Number(s);
  while (total > 9 && ![11, 22, 33].includes(total)) {
    total = [...String(total)].reduce((sum, digit) => sum + Number(digit), 0);
  }
  return total;
}

function symbols({ name, date }: Person) {
  const key = name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
  const sum = [...key].reduce(
    (n, c) =>
      n +
      1 +
      ((/[a-z]/.test(c) ? c.charCodeAt(0) - 97 : c.codePointAt(0)!) % 9),
    0,
  );
  return {
    key: key + ":" + date,
    name: digitalRoot(String(sum)),
    life: date ? digitalRoot(date.replaceAll("-", "")) : 0,
  };
}

export function compare(a: Person, b: Person) {
  const [x, y] = [symbols(a), symbols(b)].sort((l, r) =>
    l.key < r.key ? -1 : l.key > r.key ? 1 : 0,
  );
  const pair = [x.key, y.key].join("|");
  const archetypes = [
    "The Midnight Poets",
    "The Quiet Explorers",
    "The Kindred Sparks",
    "The Dream Collectors",
    "The Stargazers",
  ];
  const scores = [
    "Friendship",
    "Communication",
    "Romantic chemistry",
    "Shared energy",
  ].map((label, i) => {
    const rhythm = x.name * (i + 1) + y.name * (4 - i) + x.life + y.life;
    return { label, value: 35 + ((rhythm + (seed(pair + label) % 39)) % 65) };
  });
  return {
    scores,
    overall: Math.round(
      scores.reduce((s, v) => s + v.value, 0) / scores.length,
    ),
    title: archetypes[(x.name + y.name + x.life + y.life) % archetypes.length],
  };
}
