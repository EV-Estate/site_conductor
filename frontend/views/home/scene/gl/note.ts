// One callout: a DOM node in the label layer that follows a point of the drawing.
export type Note = {
  node: HTMLDivElement;
  at: () => void;
  on: () => boolean;
  /** Building index, or -1. */
  i: number;
  lead: boolean;
  /** 1 opens to the left. */
  home: number;
  side: number;
  w: number;
  x: number;
  y: number;
  shown: boolean;
  hot?: boolean;
};

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
  className?: string
) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function createNote(
  layer: HTMLElement,
  content: Node,
  kind: string,
  at: Note["at"],
  on: Note["on"],
  i = -1
): Note {
  const names = kind.split(" ");
  const node = el(
    "div",
    undefined,
    ["sv-note", ...names.map(n => `sv-${n}`)].join(" ")
  );
  node.append(content);
  layer.append(node);
  const home = names.includes("left") ? 1 : 0;
  return {
    node,
    at,
    on,
    i,
    lead: names.includes("lead"),
    home,
    side: home,
    w: 0,
    x: -1,
    y: -1,
    shown: false,
  };
}

export function say(note: Note, text: string) {
  const first = note.node.firstChild;
  if (first && first.textContent !== text) first.textContent = text;
}
