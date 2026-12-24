// Safe in Client Components. The data read is in `./server`.
export type { Building, BuildingImage } from "./model/schema";
export { resolveImageSrc } from "./model/image-src";
export {
  BUILDING_SHAPES,
  BUILDING_SLUGS,
  getBuildingShape,
  type BuildingShape,
  type BuildingSlug,
} from "./model/shapes";
export type { Point, ShapePart } from "./model/geometry";
