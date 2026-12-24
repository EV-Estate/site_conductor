// Bakes the whole site. The order of the calls is the order of the random
// sequence, so the town looks the same on every visit.
import type { SheetItem } from "../model";

import { CONTEXT, RULER, Shadows, Solids, Strokes } from "./buffers";
import { SITES } from "./life";
import { house, prism, rect } from "./solids";
import { bakeTerrain, hillAt, sweep } from "./terrain";

export const GAP_LEVEL = 21;
export const GAP = 9;
export const SUN = [0.72, 0.55, 0.42];

/** lite: fewer houses, palms and sand marks for a phone. */
export function bakeSite(items: SheetItem[], lite = false) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const S = new Solids(),
    L = new Strokes(),
    H = new Shadows([-0.62, -0.36]);
  bakeTerrain(S, L, rnd, lite);

  /* a few houses in loose rows, never under the text side of the sheet */
  const free = (x: number, z: number) =>
    items.every(
      b => Math.abs(x - b.at[0]) > b.r + 4.5 || Math.abs(z - b.at[1]) > 12.5
    ) &&
    SITES.every(([a, b, r]) => Math.hypot(x - a, z - b) > r) &&
    hillAt(x, z) < -1;
  // Clear strips keep the level rulers and the story text off the house lines, as seen from the default angle.
  const across = (x: number, z: number) => 0.87 * x + 0.5 * z,
    tms = across(...items[0].at);
  const clear = (x: number, z: number) =>
    across(x, z) > tms - 4 &&
    items.every(
      b =>
        Math.abs(across(x, z) - across(...b.at) + b.r + 4.5) > 4.2 ||
        z > b.at[1] + 6
    );
  for (let x = -104; x < 196; x += 7.4)
    for (const row of [-8, -21, -29, -41, -53]) {
      const px = x + (rnd() - 0.5) * 1.8,
        pz = row + (rnd() - 0.5) * 1.6,
        pick = rnd();
      if (pick < (lite ? 0.66 : 0.42) || !free(px, pz) || !clear(px, pz))
        continue;
      const at = 0.35 + sweep(px) * 0.8;
      if (pick > 0.9 && row < -8)
        prism(S, L, rect(4.6, 4), {
          ox: px,
          oz: pz,
          h: 4,
          storeys: 4,
          bay: 1.15,
          slot: CONTEXT,
          level: -1,
          width: 0.75,
          ink: 0.9,
          at,
        });
      else
        house(S, L, {
          x: px,
          z: pz,
          w: 3.5 + rnd() * 0.9,
          d: 2.7 + rnd() * 0.6,
          wall: 1.25,
          roof: 0.95,
          turned: rnd() < 0.4,
          at,
        });
    }
  for (let x = -112; x < 206; x += lite ? 8.4 : 5.2) {
    const px = x + rnd() * 2.4,
      pz = 2.1 + rnd() * 0.5,
      s = 0.9 + rnd() * 0.4,
      a0 = rnd() * 6,
      o = { width: 0.75, ink: 0.8, at: 0.45 + sweep(px), len: 0.1 },
      tx = px + 0.22 * s,
      ty = 2.4 * s;
    L.add(px, 0, pz, px + 0.05, 1.2 * s, pz, o);
    L.add(px + 0.05, 1.2 * s, pz, tx, ty, pz, o);
    for (let i = 0; i < 7; i++) {
      const a = a0 + (i / 7) * Math.PI * 2,
        c = Math.cos(a) * s,
        d = Math.sin(a) * s;
      L.add(tx, ty, pz, tx + c * 0.6, ty + 0.24 * s, pz + d * 0.6, o);
      L.add(
        tx + c * 0.6,
        ty + 0.24 * s,
        pz + d * 0.6,
        tx + c * 1.15,
        ty - 0.28 * s,
        pz + d * 1.15,
        o
      );
    }
  }

  items.forEach((b, slot) => {
    for (const part of b.parts) {
      const [px, pz] = part.at ?? [0, 0],
        ox = b.at[0] + px,
        oz = b.at[1] + pz;
      for (let f = part.from; f < part.to; f++) {
        prism(S, L, part.poly, {
          ox,
          oz,
          y: f,
          slot,
          level: f,
          bay: part.bay,
          width: 0.8,
          ink: 0.72,
          foot: f === part.from,
        });
        if (part.slab)
          prism(S, L, part.slab, {
            ox,
            oz,
            y: f,
            h: 0.2,
            slot,
            level: f,
            flip: f % 2 ? -1 : 1,
            width: 0.7,
            ink: 0.66,
            foot: true,
          });
      }
      if (part.from < 6 && part.to - part.from > 5)
        H.add(part.poly, ox, oz, slot, part.to);
      else if (part.from === 0) H.add(part.poly, ox, oz, slot, part.to);
    }
  });

  /* the opened floor of TMS: rooms as units, and the axes that tie the two halves together */
  const [tx, tz] = items[0].at,
    cw = 1.55,
    cd = 1.9,
    room = rect(cw, cd);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 3) * cw,
        z = (j - 1.5) * cd + (j < 2 ? -0.4 : 0.4);
      prism(S, L, room, {
        ox: tx + x,
        oz: tz + z,
        y: GAP_LEVEL,
        bay: 1.55,
        slot: 0,
        level: GAP_LEVEL,
        kind: 1,
        cell: [x, z, j === 3 && i < 3 ? 1 : 0],
        width: 0.85,
        ink: 0.85,
        foot: true,
      });
    }
  for (const [x, z] of [
    [-4.6, -3.6],
    [4.6, -3.6],
    [4.6, 3.6],
    [-4.6, 3.6],
  ])
    L.add(tx + x, GAP_LEVEL, tz + z, tx + x, GAP_LEVEL + 1, tz + z, {
      slot: 0,
      level: GAP_LEVEL,
      kind: 2,
      width: 0.8,
      ink: 0.9,
      accent: 1,
    });

  /* level ruler: x is the offset along the screen, y the level */
  for (let y = 0; y <= 48; y++) {
    const w = y % 10 ? 0.32 : 0.85;
    L.add(-w, y, 0, w, y, 0, {
      slot: RULER,
      level: y - 0.5,
      accent: 1,
      width: y % 10 ? 0.8 : 1.2,
    });
    if (y < 48)
      L.add(0, y, 0, 0, y + 1, 0, {
        slot: RULER,
        level: y + 0.6,
        accent: 1,
        width: 1,
      });
  }
  return { S, L, H };
}
