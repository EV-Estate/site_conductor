export const clamp = (v: number, a: number, b: number) =>
  v < a ? a : v > b ? b : v;
/** Keeps an angle within half a turn of the default, so the camera never unwinds more than that on the way out. */
export const around = (v: number) => v - 360 * Math.round((v + 30) / 360);
export const smooth = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const ease = (v: number) => {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
};

/** One step of a critically damped spring on x[i]. False once it has arrived. */
export function spring(
  x: Float64Array,
  v: Float64Array,
  i: number,
  target: number,
  w: number,
  dt: number
) {
  const e = x[i] - target,
    q = (v[i] + w * e) * dt,
    d = Math.exp(-w * dt);
  v[i] = (v[i] - w * q) * d;
  x[i] = target + (e + q) * d;
  if (Math.abs(x[i] - target) < 5e-4 && Math.abs(v[i]) < 5e-3) {
    x[i] = target;
    v[i] = 0;
    return false;
  }
  return true;
}
