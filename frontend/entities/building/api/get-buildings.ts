import "server-only";

import { config } from "@/config";
import { SITE_URL } from "@/shared/config/site";

import fallback from "../model/fallback.json";
import { buildingsResponseSchema, type Building } from "../model/schema";

/** A page that shows buildings states the same literal in `export const revalidate`. */
export const BUILDINGS_REVALIDATE_SECONDS = 3600;

// Bounds a build or a regeneration when the analytics host hangs.
const TIMEOUT_MS = 5000;

const FALLBACK = buildingsResponseSchema.parse(fallback).buildings;

/**
 * The buildings from analytics. A network, status or schema error returns the
 * checked-in copy instead of throwing: the image build has no network.
 */
export async function getBuildings(): Promise<Building[]> {
  const origin = (config.analyticsDevUrl ?? SITE_URL).replace(/\/+$/, "");
  try {
    const response = await fetch(`${origin}/api/analytics/public/buildings`, {
      next: { revalidate: BUILDINGS_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    return buildingsResponseSchema.parse(await response.json()).buildings;
  } catch (error) {
    console.error("buildings: serving the fallback copy", error);
    return FALLBACK;
  }
}

export async function getBuilding(slug: string): Promise<Building | undefined> {
  return (await getBuildings()).find(building => building.slug === slug);
}
