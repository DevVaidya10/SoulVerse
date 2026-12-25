import { it, expect } from "vitest";
import { arcana } from "./engine";
import { hinglish } from "./hinglish";
it("has a simple meaning and three different readings for every Oracle card", () => {
  expect(Object.keys(hinglish)).toHaveLength(22);
  for (const [title] of arcana) {
    const [meaning, ...readings] = hinglish[title];
    expect(meaning.trim()).toBeTruthy();
    expect(new Set(readings).size).toBe(3);
    expect(readings.every((text) => text.length > 25)).toBe(true);
  }
});
