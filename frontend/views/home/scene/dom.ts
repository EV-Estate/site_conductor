// The sections are separate components; the drawing finds them by
// `data-survey`. It measures them and never writes to their markup.
const PARTS = [
  "hero",
  "hero-text",
  "story",
  "pin",
  "beats",
  "show",
  "show-pin",
  "stage",
  "index-title",
  "index",
  "card",
  "sheet",
  "close",
  "close-text",
] as const;
type Part = (typeof PARTS)[number];

export type SurveyDom = Record<Part, HTMLElement> & {
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  readout: HTMLElement;
};

/** null when a section is missing: the drawing then stays off. */
export function findSurveyDom(
  root: ParentNode,
  layers: Pick<SurveyDom, "canvas" | "labels" | "readout">
): SurveyDom | null {
  const found: [Part, HTMLElement][] = [];
  for (const part of PARTS) {
    const selector = part === "sheet" ? "#how" : `[data-survey="${part}"]`;
    const node = root.querySelector<HTMLElement>(selector);
    if (!node) return null;
    found.push([part, node]);
  }
  // Every key of PARTS is in `found`, or the loop has returned.
  return {
    ...(Object.fromEntries(found) as Record<Part, HTMLElement>),
    ...layers,
  };
}
