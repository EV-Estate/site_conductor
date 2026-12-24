import type { Translate } from "@evinvest/i18n";

import type { Building } from "@/entities/building";

import type { SheetContent, Slot } from "../model/content";
import { Print } from "./print";

export function Pictures({
  building,
  content,
  t,
}: {
  building: Building;
  content: SheetContent;
  t: Translate;
}) {
  const pictures = building.images.filter(image => image.kind !== "plan");
  const laid = content.grid.flatMap(slot => {
    const image = pictures.find(p => p.id === slot.id);
    return image ? [{ slot, image }] : [];
  });
  // A picture added to the record later still gets a place, after the laid-out ones.
  const extra = pictures
    .filter(p => !p.cover && !content.grid.some(slot => slot.id === p.id))
    .map(image => ({ slot: { id: image.id, span: "l" } as Slot, image }));
  const shown = [...laid, ...extra];
  if (shown.length === 0) return null;
  return (
    <section className="band pics">
      <h2 data-head>{content.look}</h2>
      <div className="grid">
        {shown.map(({ slot, image }) => (
          <Print
            key={image.id}
            className={`s-${slot.span}`}
            image={image}
            t={t}
            marks={slot.marks ? content.marks?.[image.id] : undefined}
            sizes="(min-width: 900px) 1060px, 94vw"
          />
        ))}
      </div>
    </section>
  );
}
