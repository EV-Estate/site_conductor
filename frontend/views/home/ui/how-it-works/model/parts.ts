/** The named part of a drawing under the event target. */
export const partOf = (target: EventTarget) =>
  target instanceof Element
    ? target.closest<SVGElement>("[data-t]")?.dataset.t
    : undefined;

/** The part the arrow keys reach from `current`, wrapping at both ends. */
export function nextPart(
  figure: Element | null,
  current: string,
  move: number
) {
  const nodes = figure?.querySelectorAll<SVGElement>("[data-t]") ?? [];
  const names = [...new Set(Array.from(nodes, node => node.dataset.t ?? ""))];
  const at = names.indexOf(current);
  const next =
    at < 0 && move < 0
      ? names.length - 1
      : (at + move + names.length) % names.length;
  return names[next] ?? "";
}
