"use client";

// The sections are separate client islands around one drawing; this is what they
// tell each other.
import { create } from "zustand";

import type { Zone } from "./gl/state";

type Turn = { value: number; from: "band" | "scene" };

type SurveyStore = {
  selected: number;
  /** The building under the pointer on the drawing. */
  hover: number;
  /** The building the list points at, for the drawing to light. */
  listHover: number;
  /** Azimuth of the close view, in degrees. */
  turn: Turn;
  zone: Zone;
  /** The paragraph of the story the drawing is at. */
  beat: number;
  /** The story is scrolled past. */
  gone: boolean;
  set: (patch: Partial<Omit<SurveyStore, "set">>) => void;
};

/** The default view of a building. */
export const HOME_TURN = -30;

export const useSurveyStore = create<SurveyStore>(set => ({
  selected: 0,
  hover: -1,
  listHover: -1,
  turn: { value: HOME_TURN, from: "scene" },
  zone: "",
  beat: 0,
  gone: false,
  set,
}));
