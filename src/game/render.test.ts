import { describe, expect, it } from "vitest";
import { canvasPixelRatio } from "./render";

describe("canvas pixel ratio", () => {
  it("uses the device pixel ratio, capped at 2 and never at 1.2", () => {
    expect(canvasPixelRatio(1)).toBe(1);
    expect(canvasPixelRatio(1.25)).toBe(1.25);
    expect(canvasPixelRatio(1.5)).toBe(1.5);
    expect(canvasPixelRatio(2)).toBe(2);
    expect(canvasPixelRatio(3)).toBe(2);
  });
});
