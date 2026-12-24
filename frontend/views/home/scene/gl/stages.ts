// Displayed progress of each stage. Scroll only sets the targets.
import { clamp, smooth } from "./math";
import { CRANES } from "./life";

export const N = 7;
export const STOREY_BASE = [3, 2, 2, 2, 2, 2, 2];
/** Indexes into X: buildings 0-6, then these, then one per crane. */
export const GAP_ = N,
  SPLIT = N + 1,
  PICK = N + 2,
  WASH = N + 3,
  RULE = N + 4,
  CRANE = N + 5;

export function createStages(selected: number) {
  const X = new Float64Array(CRANE + CRANES.length),
    XV = new Float64Array(X.length);
  const pres = new Float64Array(N),
    presV = new Float64Array(N),
    bold = new Float64Array(N),
    boldV = new Float64Array(N);
  pres[selected] = 1;
  const flags = { snap: true, busy: false };
  return {
    X,
    XV,
    pres,
    presV,
    bold,
    boldV,
    flags,
    /** Built floors of each building as last drawn. */
    seen: new Float64Array(N),
    // Critically damped, with a speed limit: a fast flick still plays the whole stage, in about 0.4 s.
    chase(i: number, target: number, cap: number, dt: number) {
      const from = X[i],
        e = from - target,
        q = (XV[i] + 15 * e) * dt,
        d = Math.exp(-15 * dt),
        step = clamp(target + (e + q) * d - from, -cap * dt, cap * dt);
      if (flags.snap || (Math.abs(e) < 5e-4 && Math.abs(XV[i]) < 5e-3)) {
        X[i] = target;
        XV[i] = 0;
        return;
      }
      XV[i] = step / dt;
      X[i] = from + step;
      flags.busy = true;
    },
    // A quick build spreads over more floors, so it reads as a wave. Floors that already stand never lift.
    floors(i: number, f: number, drawn: number, T: { x: number; y: number }) {
      const base = STOREY_BASE[i],
        A = Math.min(
          0.02 +
            (4.8 + Math.min(7, Math.abs(XV[i]) * 2.8)) *
              smooth(Math.min(f, 1 - f), 0, 0.14),
          1 + f * (drawn - base)
        );
      T.x = base + f * (drawn - base + A);
      T.y = A;
      return clamp(T.x - A, Math.min(base, drawn), drawn);
    },
  };
}
export type Stages = ReturnType<typeof createStages>;
