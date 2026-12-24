import { z } from "zod";

// The frozen analytics contract (GET /api/analytics/public/buildings). Every
// key is always present; only developer, floors and building_type are nullable.
const buildingImageSchema = z.object({
  id: z.string().min(1),
  /** Root-relative and opaque: resolve it with `resolveImageSrc`, never build it. */
  src: z.string().startsWith("/"),
  kind: z.enum(["photo", "render", "plan", "interior"]),
  medium: z.enum(["photo", "render", "ai", "drawing"]),
  alt: z.string(),
  caption: z.string(),
  credit: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  cover: z.boolean(),
});

export const buildingSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  developer: z.string().nullable(),
  address: z.string(),
  floors: z.number().int().positive().nullable(),
  building_type: z.string().nullable(),
  construction: z.enum(["completed", "under_construction"]),
  description: z.array(z.string()),
  /** ISO date, YYYY-MM-DD. */
  as_of: z.iso.date(),
  images: z
    .array(buildingImageSchema)
    .refine(
      images => images.filter(i => i.cover).length <= 1,
      "more than one cover"
    ),
});

export const buildingsResponseSchema = z.object({
  buildings: z.array(buildingSchema),
});

export type BuildingImage = z.infer<typeof buildingImageSchema>;
export type Building = z.infer<typeof buildingSchema>;
