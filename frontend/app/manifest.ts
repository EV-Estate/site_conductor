import type { MetadataRoute } from "next";
import { SITE } from "@/shared/config/site";

// Web App Manifest (served at /manifest.webmanifest). Static — no request data.
// Icon is the brand logo SVG (one scalable asset, `sizes: any`) — no rasters.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.product}: ${SITE.tagline}`,
    short_name: SITE.product,
    description: SITE.description,
    start_url: "/",
    display: "browser",
    background_color: SITE.theme.mist,
    theme_color: SITE.theme.mist,
    icons: [
      {
        src: "/assets/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
