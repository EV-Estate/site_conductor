import {
  BUILDING_SHAPES,
  BUILDING_SLUGS,
  type Building,
  type BuildingSlug,
  type Point,
  type ShapePart,
} from "@/entities/building";

/** One row of the sheet: the drawn massing joined with the record's facts. */
export type SheetItem = {
  slug: BuildingSlug;
  short: string;
  at: Point;
  r: number;
  /** Floors in the illustration; the record can state none. */
  drawn: number;
  parts: ShapePart[];
  name: string;
  developer: string | null;
  address: string;
  floors: number | null;
  type: string | null;
  completed: boolean;
};

/**
 * In the fixed order of the drawing. The scene indexes buildings by this order,
 * so it runs only when the data holds every one of them.
 */
export const sheetItems = (buildings: Building[]): SheetItem[] =>
  BUILDING_SLUGS.flatMap(slug => {
    const record = buildings.find(building => building.slug === slug);
    if (!record) return [];
    const shape = BUILDING_SHAPES[slug];
    return [
      {
        slug,
        short: shape.short,
        at: shape.at,
        r: shape.radius,
        drawn: shape.drawnFloors,
        parts: shape.parts,
        name: record.name,
        developer: record.developer,
        address: record.address,
        floors: record.floors,
        type: record.building_type,
        completed: record.construction === "completed",
      },
    ];
  });
