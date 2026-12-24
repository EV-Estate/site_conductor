// The server-only half of the slice; kept out of `index.ts` so that a Client
// Component can import the shapes without pulling in the data read.
export {
  BUILDINGS_REVALIDATE_SECONDS,
  getBuilding,
  getBuildings,
} from "./api/get-buildings";
export { buildingSchema, buildingsResponseSchema } from "./model/schema";
