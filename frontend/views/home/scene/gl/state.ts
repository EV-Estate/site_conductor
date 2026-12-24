// What the parts of the running scene share. Every DOM read happens in
// layout(), never inside a frame.
export type Zone = "" | "hero" | "story" | "show" | "plan";

/** left, top, right, bottom in CSS px. */
export type Box = Float64Array;

export const makeState = (selected: number, turn: number) => ({
  W: 0,
  H: 0,
  dpr: 1,
  dprCap: 2,
  small: false,
  doc: {
    hero: 0,
    heroH: 1,
    story: 0,
    storyH: 1,
    show: 0,
    showH: 1,
    sheet: 0,
    close: 0,
    closeH: 1,
    list: 0,
    pin: 1,
  },
  box: {
    hero: new Float64Array(4),
    beat: new Float64Array(4),
    index: new Float64Array(4),
    close: new Float64Array(4),
    card: new Float64Array(4),
    title: new Float64Array(4),
  },
  zone: "" as Zone,
  /** The followed scroll position. */
  s: window.scrollY,
  sel: selected,
  hover: -1,
  turn,
});
export type State = ReturnType<typeof makeState>;

/** Offset of a pinned element from its stuck position. */
export const pinned = (st: State, top: number, height: number, y: number) => {
  const t = top - y;
  if (t > 0) return t;
  const e = top + height - st.doc.pin - y;
  return e < 0 ? e : 0;
};
