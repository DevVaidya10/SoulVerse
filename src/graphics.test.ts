import { describe, expect, it } from "vitest";
import { slowWindows, startQuality } from "./graphics";

describe("graphics budget", () => {
  it("starts balanced and adapts to limited CPU or memory", () => {
    expect(startQuality("auto", 8, 8)).toBe("balanced");
    expect(startQuality("auto", 2)).toBe("performance");
    expect(startQuality("auto", 8, 1)).toBe("performance");
    expect(startQuality("auto", 0)).toBe("balanced");
  });
  it("honors manual preferences independent of hardware", () => {
    expect(startQuality("high", 1, 1)).toBe("high");
    expect(startQuality("balanced", 1)).toBe("balanced");
    expect(startQuality("performance", 16)).toBe("performance");
  });
  it("retains borderline readings but clears slow windows after recovery", () => {
    expect([35, 36, 41, 33].reduce(slowWindows, 0)).toBe(3);
    expect([35, 36, 48, 33].reduce(slowWindows, 0)).toBe(1);
    expect([60, 59, 58].reduce(slowWindows, 0)).toBe(0);
  });
});
