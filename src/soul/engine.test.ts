import { expect, it } from "vitest";
import {
  suggestedPartner,
  suggestedTradition,
  birthday,
  discover,
  identity,
  lifePath,
  normalize,
  numberOf,
  reduce,
  zodiac,
  type Reading,
} from "./engine";
import { names, regions } from "./names";
const input: Reading = {
  name: "Marie",
  date: "1990-01-29",
  category: "Any",
  region: "Any",
  answers: [],
};
it("normalizes Unicode while retaining scripts", () => {
  expect(normalize("   ÉloÏse   MaRÍa ")).toBe("éloïse maría");
  expect(numberOf("A-J ś")).toBe(3);
  expect(numberOf("घनश्याम")).toBeNull();
  expect(
    identity.safeParse({ date: "2001-02-29", name: "Marie" }).success,
  ).toBe(false);
  expect(identity.safeParse({ date: "2000-02-29", name: "सारा" }).success).toBe(
    true,
  );
});
it("keeps master numbers during reduction", () => {
  expect([11, 22, 33, 44].map(reduce)).toEqual([11, 22, 33, 8]);
  expect(birthday(input.date)).toBe(11);
  expect(lifePath(input.date)).toBe(4);
  expect(numberOf("BIR")).toBe(2);
});
it("changes signs at each boundary", () => {
  [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22].forEach((d, i) =>
    expect(zodiac(i + 1, d)).not.toBe(zodiac(i + 1, d - 1)),
  );
  expect(zodiac(12, 22)).toBe("Capricorn");
});
it("curates unique names and ranks eight for every filter", () => {
  expect(names.length).toBeGreaterThanOrEqual(500);
  expect(new Set(names.map((n) => normalize(n.name))).size).toBe(names.length);
  for (const region of regions)
    for (const category of [
      "Masculine",
      "Feminine",
      "Neutral",
      "Any",
    ] as const) {
      const picks = discover({ ...input, region, category });
      expect(new Set(picks.map((n) => n.name)).size).toBe(8);
      for (const p of picks) {
        expect(p.region).toBe(region);
        expect(p.score).toBeGreaterThanOrEqual(0);
        expect(p.score).toBeLessThanOrEqual(100);
        expect(zodiac(+p.dob.slice(5, 7), p.day)).toBe(p.star);
      }
    }
});
it("is repeatable and rescales without missing factors", () => {
  const matches = discover(input);
  expect(matches).toEqual(discover({ ...input, name: " MARIE " }));
  expect(matches).not.toEqual(discover({ ...input, answers: [1, 2] }));
  const p = discover({ ...input, name: "莉莉" })[0];
  expect(p.factors).toHaveLength(4);
  expect(p.score).toBe(
    Math.round(p.factors.reduce((s, f) => s + f.weight * f.value, 0) / 55),
  );
});

it("draws Dev about 27% of the time without overriding preferences", () => {
  let hits = 0;
  for (let i = 0; i < 2000; i++) {
    const matches = discover({
      ...input,
      name: "Kavya",
      date: new Date(Date.UTC(1998, 0, i + 1)).toISOString().slice(0, 10),
      category: "Masculine",
      region: "India",
    });
    if (matches.some((m) => m.name === "Dev")) hits++;
    expect(matches.every((m) => m.region !== "International")).toBe(true);
    expect(new Set(matches.map((m) => m.name)).size).toBe(8);
  }
  console.log("Dev appearances in 2000 eligible readings:", hits);
  expect(hits / 2000).toBeGreaterThanOrEqual(0.25);
  expect(hits / 2000).toBeLessThanOrEqual(0.3);
  for (const filter of [
    { category: "Feminine" },
    { category: "Neutral" },
    { region: "International" },
    { region: "Marathi" },
    { name: "Dev" },
  ] as const) {
    expect(
      discover({ ...input, category: "Any", region: "India", ...filter }).some(
        (m) => m.name === "Dev",
      ),
    ).toBe(false);
  }
});

it("suggests the opposite name category and applies it to all eight matches", () => {
  for (const [name, category] of [
    ["Dev Sharma", "Feminine"],
    [" RAHUL  ", "Feminine"],
    ["प्रिया पाटील", "Masculine"],
    ["Priya", "Masculine"],
    ["देव", "Feminine"],
  ] as const) {
    expect(suggestedPartner(name)).toBe(category);
    expect(
      discover({
        ...input,
        name,
        category: suggestedPartner(name)!,
        region: "India",
      }).every((m) => m.category === category),
    ).toBe(true);
  }
  for (const name of ["Arya", "Unknownname", ""])
    expect(suggestedPartner(name)).toBeUndefined();
});

it("suggests an editable name list for the requested spellings", () => {
  for (const name of ["Zahi", "Zane Khan", "Zenaa", "Zayn"]) {
    const region = suggestedTradition(name);
    expect(region).toBe("Urdu");
    const category = suggestedPartner(name)!;
    expect(category).toBe(name === "Zenaa" ? "Masculine" : "Feminine");
    expect(
      discover({ ...input, name, region, category }).every(
        (n) => n.region === region && n.category === category,
      ),
    ).toBe(true);
  }
  expect(suggestedTradition("Dev")).toBe("India");
  expect(names.some((n) => ["Prakash", "Tifa"].includes(n.name))).toBe(false);
});

it("keeps story choices and regional spellings consistent across all profiles", () => {
  for (const n of ["सिद्धार्थ", "शुभम", "Devu"])
    expect(suggestedPartner(n)).toBe("Feminine");
  for (const n of ["प्रियांका", "श्रेया", "Priyu"])
    expect(suggestedPartner(n)).toBe("Masculine");
  for (const p of discover({
    ...input,
    name: "Dev Rao",
    answers: [1, 2, 1, 0, 1, 2],
  })) {
    expect(p.meetingChoice).toBe(1);
    expect(p.outing).toContain("lake");
    expect(p.pace).toBe(2);
    expect(p.affection).toBe(2);
    expect(p.name).not.toBe("Dev");
  }
});
