import type { Translate } from "@evinvest/i18n";

import type { BuildingSlug } from "@/entities/building";

export type Span = "full" | "wide" | "l" | "off";
export type Slot = { id: string; span: Span; marks?: boolean };
/** A callout on a picture, in percent of its box. */
export type Mark = { x: number; y: number; text: string; left?: boolean };
export type Zone = { from: number; to: number; name: string };

export type SheetContent = {
  look: string;
  grid: Slot[];
  marks?: Record<string, Mark[]>;
  zones?: Zone[];
};

/** How each sheet is laid out and annotated: editorial, not part of the API. */
export const SHEET_CONTENT: Record<
  BuildingSlug,
  (t: Translate) => SheetContent
> = {
  tms: t => ({
    look: t("building.tms.look", "The tower, seen from the sea"),
    grid: [{ id: "aerial", span: "wide", marks: true }],
    zones: [
      { from: 4, to: 28, name: t("building.tms.zone.homes", "Apartments") },
      { from: 29, to: 41, name: t("building.tms.zone.hotel", "Hotel") },
    ],
    marks: {
      aerial: [
        { x: 50.4, y: 36, text: t("building.tms.mark.tower", "TMS tower") },
        { x: 22, y: 78, text: t("building.tms.mark.beach", "City beach") },
        { x: 79, y: 34, text: t("building.tms.mark.lagoon", "Lagoon") },
      ],
    },
  }),
  q1: t => ({
    look: t("building.q1.look", "How the two towers are planned to look"),
    grid: [
      { id: "square", span: "l" },
      { id: "interior", span: "off" },
    ],
  }),
  melody: t => ({
    look: t("building.melody.look", "Two towers, a short walk from the sand"),
    grid: [{ id: "exterior", span: "wide", marks: true }],
    marks: {
      exterior: [
        { x: 51.6, y: 36, text: t("building.melody.mark.beach", "Beach") },
        {
          x: 33.8,
          y: 66.5,
          text: t("building.melody.mark.pool", "Podium pool"),
        },
      ],
    },
  }),
  triton: t => ({
    look: t("building.triton.look", "One interior image so far"),
    grid: [{ id: "interior", span: "l" }],
  }),
  calla: t => ({
    look: t("building.calla.look", "Shops at street level, homes above"),
    grid: [
      { id: "exterior", span: "full", marks: true },
      { id: "interior", span: "off" },
    ],
    marks: {
      exterior: [
        {
          x: 28.6,
          y: 87,
          text: t("building.calla.mark.shops", "Shops"),
          left: true,
        },
        {
          x: 80,
          y: 79,
          text: t("building.calla.mark.centre", "Shopping centre"),
          left: true,
        },
      ],
    },
  }),
  ecolife: t => ({
    look: t("building.ecolife.look", "Beside the river, from the air"),
    grid: [{ id: "aerial", span: "wide", marks: true }],
    marks: {
      aerial: [
        {
          x: 23.7,
          y: 53,
          text: t("building.ecolife.mark.tower", "Ecolife Riverside"),
        },
        {
          x: 65,
          y: 86,
          text: t("building.ecolife.mark.river", "Hà Thanh river"),
        },
        { x: 79, y: 33, text: t("building.ecolife.mark.lagoon", "Lagoon") },
      ],
    },
  }),
  vina2: t => ({
    look: t("building.vina2.look", "A rounded corner above the water"),
    grid: [{ id: "street", span: "wide" }],
  }),
};
