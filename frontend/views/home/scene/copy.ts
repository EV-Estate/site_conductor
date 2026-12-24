import type { SheetItem } from "./model";

/** The words the drawing writes itself, already in the reader's language. */
export type SceneCopy = {
  crownLine: (item: SheetItem) => string;
  status: (item: SheetItem) => string;
  yourUnits: string;
  level: (n: number) => string;
  floors: (n: number) => string;
  select: (name: string) => string;
  href: (item: SheetItem) => string;
};
