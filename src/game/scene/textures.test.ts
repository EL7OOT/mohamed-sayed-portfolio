import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { makeDishTexture, makeFieldTexture, makeGridTexture, makeRockTexture, makeTextTexture } from "./textures";

afterEach(() => vi.restoreAllMocks());

describe("scene texture resolution", () => {
  const cases = [
    ["rock", makeRockTexture, 1024, 1024, 4],
    ["signage", () => makeTextTexture("Evo Events", "Projects"), 2048, 512, 2],
    ["field", makeFieldTexture, 1024, 1024, 4],
    ["grid", makeGridTexture, 1024, 1024, 8],
    ["dish", makeDishTexture, 1024, 1024, 4],
  ] as const;

  it.each(cases)("draws %s at >=2x and >=1024px with maximum anisotropy", (_name, create, width, height, factor) => {
    const scale = vi.fn();
    const gradient = { addColorStop: vi.fn() };
    const ctx = new Proxy({ scale, createRadialGradient: () => gradient }, {
      get(target, key) {
        return Reflect.get(target, key) ?? vi.fn();
      },
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    const texture = create();
    const canvas = texture.image as HTMLCanvasElement;
    expect([canvas.width, canvas.height]).toEqual([width, height]);
    expect(scale).toHaveBeenCalledWith(factor, factor);
    expect(texture.anisotropy).toBe(16);
    expect(texture.magFilter).toBe(THREE.LinearFilter);
    expect(texture.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    expect(texture.generateMipmaps).toBe(true);
    texture.dispose();
  });
});