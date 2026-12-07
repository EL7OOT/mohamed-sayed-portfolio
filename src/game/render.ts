/** Native device pixel ratio for the WebGL canvas, capped at 2 (never lower than 1). */
export function canvasPixelRatio(devicePixelRatio: number): number {
  return Math.min(Math.max(devicePixelRatio || 1, 1), 2);
}
