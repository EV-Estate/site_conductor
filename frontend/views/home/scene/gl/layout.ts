import type { SurveyDom } from "../dom";

import type { State } from "./state";

const measure = (node: HTMLElement, out: Float64Array, top: number) => {
  const r = node.getBoundingClientRect();
  out[0] = r.left;
  out[1] = r.top - top;
  out[2] = r.right;
  out[3] = r.bottom - top;
};

/** Reads the sizes and the text areas of every section the drawing keeps clear. */
export function measureLayout(st: State, dom: SurveyDom) {
  const { doc, box } = st;
  const y = window.scrollY,
    top = (n: HTMLElement) => n.getBoundingClientRect().top + y;
  doc.hero = top(dom.hero);
  doc.heroH = dom.hero.offsetHeight;
  doc.story = top(dom.story);
  doc.storyH = dom.story.offsetHeight;
  doc.show = top(dom.show);
  doc.showH = dom.show.offsetHeight;
  doc.sheet = top(dom.sheet);
  doc.close = top(dom.close);
  doc.closeH = dom.close.offsetHeight;
  doc.pin = dom.pin.offsetHeight;
  measure(dom["hero-text"], box.hero, -y);
  measure(dom.beats, box.beat, dom.pin.getBoundingClientRect().top);
  const sp = dom["show-pin"].getBoundingClientRect().top;
  measure(dom.index, box.index, sp);
  doc.list = box.index[1];
  box.index[1] = dom["index-title"].getBoundingClientRect().top - sp;
  measure(dom.card, box.card, sp);
  measure(dom["index-title"], box.title, sp);
  measure(dom["close-text"], box.close, -y);
}
