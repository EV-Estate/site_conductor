/**
 * Splits a plain-text heading into the lines it wraps to now, each inside a
 * clipping `.mask`. `restore` puts the original nodes back, so a resize wraps
 * again and React keeps the text node it owns.
 */
export function lines(heading: HTMLElement): {
  inner: HTMLElement[];
  restore: () => void;
} {
  const original = Array.from(heading.childNodes);
  const words = (heading.textContent ?? "")
    .trim()
    .split(/\s+/)
    .map(word => {
      const span = document.createElement("span");
      span.textContent = word;
      span.style.display = "inline-block";
      return span;
    });
  heading.replaceChildren(...words.flatMap(span => [span, " "]));

  const rows: string[][] = [];
  let top: number | undefined;
  for (const span of words) {
    // The 4px slack keeps sub-pixel baseline differences on one row.
    if (top === undefined || Math.abs(span.offsetTop - top) > 4) {
      rows.push([]);
      top = span.offsetTop;
    }
    rows.at(-1)?.push(span.textContent ?? "");
  }

  const inner: HTMLElement[] = [];
  heading.replaceChildren(
    ...rows.map(row => {
      const mask = document.createElement("span");
      const line = document.createElement("span");
      mask.className = "mask";
      line.className = "ln";
      line.textContent = `${row.join(" ")} `;
      mask.append(line);
      inner.push(line);
      return mask;
    })
  );
  return { inner, restore: () => heading.replaceChildren(...original) };
}
