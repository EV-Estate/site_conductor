// Massing of the seven buildings, for the drawn and the 3D views. Units are
// scene units; `from`/`to` count floors. It is an illustration, not a survey.

import {
  hShape,
  rect,
  rounded,
  vShape,
  type Point,
  type ShapePart,
} from "./geometry";

export type BuildingShape = {
  short: string;
  /** Floors in the illustration; the record can state none (`floors: null`). */
  drawnFloors: number;
  /** Position on the site plan. */
  at: Point;
  radius: number;
  parts: ShapePart[];
};

/** In the order the API returns the buildings. */
export const BUILDING_SLUGS = [
  "tms",
  "q1",
  "melody",
  "triton",
  "calla",
  "ecolife",
  "vina2",
] as const;
export type BuildingSlug = (typeof BUILDING_SLUGS)[number];

export const BUILDING_SHAPES: Record<BuildingSlug, BuildingShape> = {
  tms: {
    short: "TMS Luxury",
    drawnFloors: 42,
    at: [0, -14],
    radius: 9,
    parts: [
      { poly: rect(17, 14), from: 0, to: 3, bay: 1.7 },
      {
        poly: rounded(11, 9, 3),
        slab: rounded(12, 10, 3.4),
        from: 3,
        to: 40,
        bay: 1.25,
      },
      { poly: rounded(8.4, 6.6, 2.2), from: 40, to: 42, bay: 1 },
    ],
  },
  q1: {
    short: "Q1 Tower",
    drawnFloors: 40,
    at: [28, -16],
    radius: 14,
    parts: [
      { poly: rect(11, 13), from: 0, to: 5, at: [-7.5, 0], bay: 1.6 },
      { poly: rect(9, 10), from: 5, to: 22, at: [-7.5, -1], bay: 1.1 },
      { poly: rect(7, 8), from: 22, to: 23, at: [-7.5, -1], bay: 0 },
      { poly: rect(9, 10), from: 23, to: 40, at: [-7.5, -1], bay: 1.1 },
      {
        poly: rounded(10, 11, 3),
        slab: rounded(11.4, 12.4, 3.6, 5, 0.045),
        from: 0,
        to: 38,
        at: [7, 2],
        bay: 1.4,
      },
    ],
  },
  melody: {
    short: "Melody",
    drawnFloors: 35,
    at: [64, -15],
    radius: 18,
    parts: [
      { poly: rect(12, 12), from: 0, to: 5, at: [-12, 0], bay: 1.5 },
      { poly: rect(8, 8.5), from: 5, to: 35, at: [-12.8, 0], bay: 1 },
      { poly: rect(18, 12), from: 0, to: 5, at: [9, 0], bay: 1.5 },
      { poly: rect(15.5, 8), from: 5, to: 35, at: [9, 0], bay: 1 },
    ],
  },
  triton: {
    short: "Triton",
    drawnFloors: 48,
    at: [97, -18],
    radius: 8,
    parts: [
      { poly: rect(14, 13), from: 0, to: 4, bay: 1.6 },
      {
        poly: rounded(10.5, 9.5, 1.4, 3),
        slab: rounded(11.2, 10.2, 1.6, 3),
        from: 4,
        to: 36,
        bay: 1.2,
      },
      {
        poly: rounded(8.4, 7.4, 1.2, 3),
        slab: rounded(9, 8, 1.4, 3),
        from: 36,
        to: 48,
        bay: 1.2,
      },
    ],
  },
  calla: {
    short: "The Calla",
    drawnFloors: 29,
    at: [27, -47],
    radius: 12,
    parts: [
      { poly: rect(24, 14), from: 0, to: 3, bay: 1.6 },
      { poly: vShape, from: 3, to: 29, bay: 1 },
    ],
  },
  ecolife: {
    short: "Ecolife",
    drawnFloors: 27,
    at: [126, -18],
    radius: 10,
    parts: [
      { poly: rect(18, 14), from: 0, to: 2, bay: 1.6 },
      { poly: hShape, from: 2, to: 27, bay: 1 },
    ],
  },
  vina2: {
    short: "Vina2",
    drawnFloors: 20,
    at: [156, -16],
    radius: 12,
    parts: [
      { poly: rect(22, 11), from: 0, to: 2, bay: 1.6 },
      {
        poly: rect(20, 7.5),
        slab: rect(20.6, 8.6),
        from: 2,
        to: 20,
        bay: 1.25,
      },
    ],
  },
};

const isBuildingSlug = (slug: string): slug is BuildingSlug =>
  (BUILDING_SLUGS as readonly string[]).includes(slug);

/** A building the API adds later has no drawing yet. */
export const getBuildingShape = (slug: string): BuildingShape | undefined =>
  isBuildingSlug(slug) ? BUILDING_SHAPES[slug] : undefined;
