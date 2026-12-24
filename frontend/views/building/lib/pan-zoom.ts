export type Transform = { x: number; y: number; k: number };

export type PanZoom = {
  /** `at` is the point that stays still, in the box's own pixels. */
  zoom: (factor: number, at?: [number, number], glide?: boolean) => void;
  pan: (dx: number, dy: number, glide?: boolean) => void;
  reset: () => void;
  fit: () => void;
  zoomed: () => boolean;
};

export function createPanZoom({
  box,
  size,
  max,
  paint,
  onScale,
}: {
  box: HTMLElement;
  size: { width: number; height: number };
  max: number;
  paint: (from: Transform, to: Transform, glide: boolean) => void;
  onScale: (scale: number) => void;
}): PanZoom {
  let scale = 1;
  let x = 0;
  let y = 0;
  let base = 1;
  // Smaller than the box: centred. Larger: its edges never come inside.
  const keep = (v: number, length: number, room: number) =>
    length <= room
      ? (room - length) / 2
      : Math.min(0, Math.max(room - length, v));
  const set = (next: number, nx: number, ny: number, glide = false) => {
    const from = { x, y, k: scale * base };
    scale = Math.min(max, Math.max(1, next));
    x = keep(nx, size.width * base * scale, box.clientWidth);
    y = keep(ny, size.height * base * scale, box.clientHeight);
    paint(from, { x, y, k: scale * base }, glide);
    onScale(scale);
  };
  return {
    zoom: (
      factor,
      at = [box.clientWidth / 2, box.clientHeight / 2],
      glide = true
    ) => {
      const next = Math.min(max, Math.max(1, scale * factor));
      const ratio = next / scale;
      set(
        next,
        at[0] - (at[0] - x) * ratio,
        at[1] - (at[1] - y) * ratio,
        glide
      );
    },
    pan: (dx, dy, glide = false) => set(scale, x + dx, y + dy, glide),
    reset: () => set(1, 0, 0, true),
    fit: () => {
      base =
        Math.min(box.clientWidth / size.width, box.clientHeight / size.height) *
        0.96;
      set(1, 0, 0);
    },
    zoomed: () => scale > 1.01,
  };
}
