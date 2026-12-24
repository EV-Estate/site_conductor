import { config } from "@/config";

/**
 * Absolute URL of an API image on the site origin, so next/image can resize it
 * (`images.remotePatterns`). A launch without a site URL is a dev run: the path
 * stays relative and the analytics rewrite in next.config serves it.
 */
export function resolveImageSrc(src: string): string {
  const origin = config.public.siteUrl;
  return origin ? new URL(src, origin).href : src;
}
