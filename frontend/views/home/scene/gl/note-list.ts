// The callouts of the sheet: which ones exist, where they point and when they show.
import type { SheetItem } from "../model";
import type { SceneCopy } from "../copy";

import { createNote, el } from "./note";
import type { Projection } from "./projection";
import { GAP_LEVEL } from "./site";
import type { Stages } from "./stages";
import type { State } from "./state";

export type NoteContext = {
  layer: HTMLElement;
  items: SheetItem[];
  copy: SceneCopy;
  st: State;
  view: Projection;
  stages: Stages;
  /** Moves the projected point to a level of the ruler. */
  ruler: (level: number) => void;
  ruled: { level: number; ink: number; host: number; open: number };
};

const stack = (title: string, sub?: string) => {
  const box = el("div");
  box.append(el("b", title), ...(sub ? [el("span", sub)] : []));
  return box;
};

export function createNotes({
  layer,
  items,
  copy,
  st,
  view,
  stages,
  ruler,
  ruled,
}: NoteContext) {
  const crownOf =
    (i: number, dx = 0, dz = 0) =>
    () =>
      view.set(items[i].at[0] + dx, stages.seen[i], items[i].at[1] + dz);
  const atLevel = () => ruler(ruled.level);
  const inHero = () => st.zone === "hero" && !st.small && st.s < st.H * 0.12;
  // On a phone the label needs room left of the ruler.
  const fitsRuler = () => {
    ruler(ruled.level);
    return !st.small || view.px() > 102;
  };

  const count = createNote(
    layer,
    el("span"),
    "mark",
    atLevel,
    () => ruled.ink > 0.5 && st.zone === "story" && fitsRuler()
  );
  const crown = createNote(
    layer,
    el("span"),
    "mark",
    atLevel,
    () =>
      st.zone === "show" &&
      ruled.ink > 0.5 &&
      !!items[ruled.host].floors &&
      fitsRuler()
  );

  const notes = [
    createNote(
      layer,
      stack(items[0].name, copy.crownLine(items[0])),
      "lead left high",
      crownOf(0),
      inHero
    ),
    createNote(
      layer,
      stack(items[1].name, copy.status(items[1])),
      "lead",
      crownOf(1, 7, 2),
      inHero
    ),
    count,
    createNote(
      layer,
      stack(copy.yourUnits),
      "unit lead below",
      () =>
        view.set(items[0].at[0] - 3.6, GAP_LEVEL + 1.6, items[0].at[1] + 6.9),
      () => st.zone === "story" && ruled.open > 0.75
    ),
    ...[10, 20, 30, 40].map(f =>
      createNote(
        layer,
        el("span", String(f)),
        "mark small",
        () => ruler(f),
        () =>
          st.zone === "show" &&
          ruled.ink > 0.5 &&
          ruled.level >= f &&
          (items[ruled.host].floors ?? 0) > f + 2
      )
    ),
    crown,
    ...items.flatMap((b, i) => {
      const short = el("div");
      short.append(el("span", b.short));
      const link = el("a");
      link.href = copy.href(b);
      link.tabIndex = -1;
      link.dataset.open = String(i);
      const name = el("span", b.short);
      // A phone plan has no room for the second word of the longest name.
      const cutAt = b.short.indexOf(" Luxury");
      if (cutAt > 0)
        name.replaceChildren(
          b.short.slice(0, cutAt),
          el("em", b.short.slice(cutAt))
        );
      link.append(name);
      const plan = el("div");
      plan.append(link);
      const deep = ["q1", "triton", "vina2"].includes(b.slug) ? " deep" : "";
      return [
        createNote(
          layer,
          short,
          "lead stub",
          crownOf(i),
          () =>
            st.zone === "show" &&
            !st.small &&
            i !== st.sel &&
            stages.pres[i] < 0.1,
          i
        ),
        createNote(
          layer,
          plan,
          "lead plan below" + deep,
          () =>
            view.set(b.at[0], 0, b.at[1] + (b.slug === "calla" ? 8.6 : 7.5)),
          () => st.zone === "plan"
        ),
      ];
    }),
  ];
  return { notes, count, crown };
}
