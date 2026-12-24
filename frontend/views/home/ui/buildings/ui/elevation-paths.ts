import type { SheetItem } from "../../../scene/model";

/** One floor is 3 units of the view box. */
const FLOOR = 3;
const GROUND = 150;
export const WIDTH = 128;

const round = (v: number) => Math.round(v * 10) / 10;

export function elevationPaths(item: SheetItem) {
  const spans = item.parts
    .map(part => {
      const xs = (part.slab ?? part.poly).map(v => v[0] + (part.at?.[0] ?? 0));
      return {
        left: Math.min(...xs),
        right: Math.max(...xs),
        from: part.from,
        to: part.to,
        depth: part.at?.[1] ?? 0,
      };
    })
    .sort((a, b) => a.depth - b.depth);
  const lo = Math.min(...spans.map(s => s.left)),
    hi = Math.max(...spans.map(s => s.right));
  const k = Math.min(FLOOR, 84 / (hi - lo));
  const x = (v: number) => round(76 + (v - (lo + hi) / 2) * k);
  const y = (f: number) => round(GROUND - f * FLOOR);

  const boxes = spans.map(s => {
    let floors = "";
    for (let f = s.from + 2; f < s.to; f += 2)
      floors += `M${x(s.left)} ${y(f)}H${x(s.right)}`;
    return {
      outline: `M${x(s.left)} ${y(s.from)}V${y(s.to)}H${x(s.right)}V${y(s.from)}Z`,
      floors,
    };
  });

  const labels: { text: number; y: number; top: boolean }[] = [];
  let rule = "";
  const total = item.floors;
  if (total) {
    rule = `M22 ${GROUND}V${y(total)}M18 ${y(total)}H26`;
    for (let f = 0; f <= total; f += 10) {
      rule += `M18 ${y(f)}H26`;
      // A round number too near the top would sit on the total.
      if (f && total - f > 4)
        labels.push({ text: f, y: y(f) + 3.5, top: false });
    }
    labels.push({ text: total, y: y(total) + 3.5, top: true });
  }
  return { boxes, rule, labels, ground: `M28 ${GROUND}H124` };
}
