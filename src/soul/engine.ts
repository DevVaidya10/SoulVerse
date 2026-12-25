import { z } from "zod";
import { names, type Category, type Region } from "./names";

export const normalize = (name: string) =>
  name.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();

export function reduce(n: number): number {
  while (n > 9 && ![11, 22, 33].includes(n))
    n = Array.from(String(n)).reduce((a, c) => a + Number(c), 0);
  return n;
}

export function numberOf(name: string) {
  const letters = normalize(name).normalize("NFD").match(/[a-z]/g);
  return letters
    ? reduce(
        letters.reduce((sum, c) => sum + 1 + ((c.charCodeAt(0) - 97) % 9), 0),
      )
    : null;
}
export const lifePath = (date: string) =>
  reduce([...date.replaceAll("-", "")].reduce((a, c) => a + Number(c), 0));
export const birthday = (date: string) => reduce(+date.slice(-2));
const signs =
  "Capricorn Aquarius Pisces Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius".split(
    " ",
  );
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
export function zodiac(month: number, day: number) {
  return signs[
    (month -
      1 +
      Number(
        day >= [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22][month - 1],
      )) %
      12
  ];
}

export const identity = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your preferred name.")
    .max(60)
    .regex(
      /^(?=.*\p{L})[\p{L}\p{M} ’'.\u200c\u200d\-]+$/u,
      "Use letters, spaces, hyphens or apostrophes.",
    ),
  date: z.string().refine((value) => {
    const day = new Date(value + "T00:00Z");
    return (
      /^\d{4}-\d\d-\d\d$/.test(value) &&
      value >= "0001-01-01" &&
      Number.isFinite(+day) &&
      day.toISOString().startsWith(value) &&
      new Date(value + "T00:00") <= new Date()
    );
  }, "Choose a real birth date up to today."),
});
export type Reading = z.infer<typeof identity> & {
  category: Category | "Any";
  region: Region | "India" | "Any";
  answers: (number | null)[];
};

const firstNames = new Map(
  names.map((person) => [normalize(person.name), person.category]),
);
// Common alternate spellings and Devanagari inputs. Never infer from a suffix.
for (const name of [
  "देव",
  "राहुल",
  "अमित",
  "रोहित",
  "अर्जुन",
  "आदित्य",
  "सागर",
  "विराट",
  "अनिकेत",
  "आरव",
  "देवेश",
  "devesh",
  "devansh",
])
  firstNames.set(name, "Masculine");
for (const name of [
  "प्रिया",
  "नेहा",
  "रिया",
  "अंजली",
  "अंजलि",
  "साक्षी",
  "आरती",
  "आरोही",
  "अनन्या",
  "पूजा",
  "श्रुती",
  "श्रुति",
  "priya",
  "riya",
  "pooja",
  "puja",
])
  firstNames.set(name, "Feminine");

for (const name of "devu devanshu deva aaryav aarav aryan shubh shubham sid siddhant siddharth adi aditya abhi omkar om yogesh yashraj आर्यन यश ओम ओमकार सिद्धार्थ शुभम अथर्व वेदांत विहान ईशान कार्तिक सोहम तनय विराज आदित्य अक्षय".split(
  " ",
))
  firstNames.set(name, "Masculine");
for (const name of "priyanka priyu anushka anushree aaru aashi shreya shriya shruti tanvi ritika khushi shraddha ankita sneha anju anushka isha aanya अनुष्का श्रद्धा सानिका स्वरा स्नेहा सई ईशा सिया कियारा जान्हवी प्रियांका नेत्रा अन्वी श्रेया तन्वी वैष्णवी राधिका अदिती खुशी".split(
  " ",
))
  firstNames.set(name, "Feminine");
firstNames.set("zane", "Masculine");
firstNames.set("zeena", "Feminine");
firstNames.set("prakash", "Masculine");
// Name-list preference only. These spellings can occur in many communities.
const urduSuggestions = new Set([
  ...names
    .filter((n) => n.region === "Urdu" && n.category !== "Neutral")
    .map((n) => normalize(n.name)),
  ..."zane zeena aisha ayesha fatima imran zaid farhan aamir salman zainab".split(
    " ",
  ),
]);
firstNames.set("zainab", "Feminine");
export function suggestedTradition(name: string): Reading["region"] {
  return urduSuggestions.has(normalize(name).split(" ")[0]) ? "Urdu" : "India";
}
export function suggestedPartner(
  name: string,
): "Feminine" | "Masculine" | undefined {
  const first = normalize(name)
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC");
  const category = firstNames.get(first);
  if (category === "Masculine") return "Feminine";
  if (category === "Feminine") return "Masculine";
}
export function randomStream(key: string) {
  let seed = 2166136261;
  for (const letter of key)
    seed = Math.imul(seed ^ (letter.codePointAt(0) ?? 0), 16777619);
  return (size: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * size);
  };
}
const personalities = [
  [
    "The Cartographer",
    "walking and sketching maps",
    "asks thoughtful questions",
    "plans tiny adventures",
    "a heritage walk followed by hot jalebis",
    "curiosity",
    "a need to plan every turn",
  ],
  [
    "The Poet",
    "poetry and stargazing",
    "takes time to find the right words",
    "leaves handwritten notes",
    "sharing favourite poems over chai on the terrace",
    "patience",
    "long silences",
  ],
  [
    "The Gardener",
    "baking and tending plants",
    "listens before speaking",
    "remembers the little things",
    "a picnic under a gulmohar tree",
    "steadiness",
    "a fondness for routine",
  ],
  [
    "The Storyteller",
    "college theatre and live music",
    "tells stories with both hands",
    "makes playlists for ordinary days",
    "a live ghazal evening",
    "humour",
    "a taste for the unexpected",
  ],
  [
    "The Dreamer",
    "photography and travel",
    "shares ideas in pictures",
    "collects keepsakes",
    "a sunset walk with two cones of roasted peanuts",
    "imagination",
    "a wandering attention span",
  ],
  [
    "The Artisan",
    "pottery and drawing",
    "prefers long, direct talks",
    "creates one-of-a-kind gifts",
    "a pottery workshop at a local crafts mela",
    "honesty",
    "a perfectionist streak",
  ],
];

export const questions = [
  [
    "Where might you first meet?",
    "At a cosy café",
    "At a live gig",
    "At a college fest",
  ],
  [
    "What feels like affection?",
    "Small gestures",
    "Time together",
    "Spoken words",
  ],
  ["Choose a dream date", "Street food", "A lakeside walk", "Live music"],
  [
    "Where do you feel at home?",
    "Just us two",
    "With close friends",
    "In a crowd",
  ],
  ["What draws you in?", "Kindness", "Curiosity", "Wit"],
  [
    "Choose a pace for your story",
    "A slow bloom",
    "A gentle surprise",
    "A sudden spark",
  ],
];

function affinity(a: number, b: number, count: number) {
  const distance = Math.abs(a - b);
  return (
    100 -
    Math.round(
      (Math.min(distance, count - distance) * 76) / Math.floor(count / 2),
    )
  );
}
function numberAffinity(a: number, b: number) {
  return a === b ? 100 : Math.min(94, affinity(a % 9, b % 9, 9));
}

export function discover(input: Reading) {
  const { category, region, date } = input;
  const normalized = normalize(input.name);
  const answers = questions.map((_, i) => input.answers[i] ?? null);
  const key = JSON.stringify([
    "v3",
    normalized,
    date,
    category,
    region,
    answers,
  ]);
  const roll = randomStream(key);
  const givenName = normalized.split(" ")[0];
  const pool = names.filter(
    (n) =>
      normalize(n.name) !== givenName &&
      (category === "Any" || n.category === category) &&
      (region === "Any" ||
        (region === "India"
          ? n.region !== "International"
          : n.region === region)),
  );
  // Reserve one of eight places, never a rank. Exclude Dev from the ordinary
  // draw so smaller name pools cannot inflate the cameo rate.
  const devIndex = pool.findIndex((person) => person.name === "Dev");
  const dev = devIndex < 0 ? undefined : pool.splice(devIndex, 1)[0];
  const cameo = randomStream("cameo|" + key);
  const cameoSlot = dev && cameo(100) < 27 ? cameo(8) : -1;
  const [, month, day] = date.split("-").map(Number);
  const sign = zodiac(month, day);
  const num = numberOf(normalized);
  return Array.from({ length: 8 }, (_, index) => {
    const candidate =
      index === cameoSlot && dev ? dev : pool.splice(roll(pool.length), 1)[0];
    const seed = key + "|" + candidate.name;
    const rand = randomStream(seed);
    const m = 1 + rand(12),
      d = 1 + rand(28);
    const dob = [
      1980 + rand(31),
      String(m).padStart(2, "0"),
      String(d).padStart(2, "0"),
    ].join("-");
    const star = zodiac(m, d);
    const [archetype, hobbies, voice, romance, outing, strength, difference] =
      personalities[rand(personalities.length)];
    const picks = answers.map(() => rand(3));
    const matches = answers.flatMap((answer, i) =>
      answer === null
        ? []
        : [
            answer === picks[i]
              ? 100
              : answer === 1 || picks[i] === 1
                ? 65
                : 30,
          ],
    );
    const numbers = (a: number, b: number) => ({
      value: numberAffinity(a, b),
      pair: a + " & " + b,
    });
    const factors = [
      ...(num
        ? [
            {
              label: "Name",
              weight: 25,
              ...numbers(num, numberOf(candidate.name)!),
            },
          ]
        : []),
      {
        label: "Life path",
        weight: 20,
        ...numbers(lifePath(date), lifePath(dob)),
      },
      {
        label: "Signs",
        weight: 20,
        pair: sign + " & " + star,
        value: affinity(signs.indexOf(sign), signs.indexOf(star), 12),
      },
      {
        label: "Months",
        weight: 10,
        pair: months[month - 1] + " & " + months[m - 1],
        value: affinity(month, m, 12),
      },
      ...(matches.length
        ? [
            {
              label: "Preferences",
              weight: 20,
              pair:
                matches.filter((x) => x === 100).length +
                " of " +
                matches.length +
                " alike",
              value: Math.round(
                matches.reduce((a, b) => a + b) / matches.length,
              ),
            },
          ]
        : []),
      {
        label: "Birthday",
        weight: 5,
        ...numbers(birthday(date), birthday(dob)),
      },
    ];
    const score = Math.round(
      factors.reduce((a, f) => a + f.value * f.weight, 0) /
        factors.reduce((a, f) => a + f.weight, 0),
    );
    const shared = answers.flatMap((answer, i) =>
      answer === picks[i] ? [questions[i][answer + 1]] : [],
    );
    return {
      ...candidate,
      meetingChoice: answers[0],
      affection: answers[1],
      dateChoice: answers[2],
      pace: answers[5],
      seed,
      index,
      dob,
      month: months[m - 1],
      day: d,
      star,
      archetype,
      hobbies,
      voice,
      romance,
      outing:
        answers[2] == null
          ? outing
          : [
              "a street-food walk with a pani puri taste test",
              "a walk around the lake at sunset",
              "an acoustic set at a tucked-away café",
            ][answers[2]],
      strength,
      difference,
      shared,
      score,
      factors,
    };
  }).sort((a, b) => b.score - a.score || a.index - b.index);
}
export type Match = ReturnType<typeof discover>[number];
