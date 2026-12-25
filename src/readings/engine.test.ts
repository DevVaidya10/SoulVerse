import { describe, expect, it } from "vitest";
import {
  arcana,
  compare,
  daily,
  fortunes,
  localDay,
  pointer,
  spinTarget,
} from "./engine";

describe("reading mechanics", () => {
  it("lands at the intended centre from any preceding sector", () => {
    for (let angle = 0; angle < 12 * 360; angle += 45) {
      for (let i = 0; i < fortunes.length; i++) {
        const final = spinTarget(angle, i);
        expect(final - angle).toBeGreaterThanOrEqual(5 * 360);
        expect(final % 45).toBe(0);
        expect([
          pointer(final),
          pointer(final - 22),
          pointer(final + 22),
        ]).toEqual([i, i, i]);
      }
    }
  });
  it("is stable through the local day, including leap day", () => {
    const morning = localDay(new Date(2024, 1, 29, 0));
    expect(morning).toBe("2024-02-29");
    expect(daily(morning)).toEqual(
      daily(localDay(new Date(2024, 1, 29, 23, 59))),
    );
    expect(daily(morning)).not.toEqual(daily("2024-03-01"));
    expect(arcana).toHaveLength(22);
    expect(new Set(arcana.map((c) => c[0])).size).toBe(22);
    expect(arcana[daily(morning).card]).toBeDefined();
  });
  it("compares a pair symmetrically with or without dates", () => {
    for (const name of ["Zoë", "Mei Lin", "रेवा"]) {
      for (const date of ["", "1992-03-11"]) {
        const x = { name, date },
          y = { name: "zoe", date: "1991-04-18" };
        const value = compare(x, y);
        expect(compare(y, x)).toEqual(value);
        expect(value.overall).toBeGreaterThanOrEqual(0);
        expect(value.overall).toBeLessThanOrEqual(100);
      }
    }
  });
});
