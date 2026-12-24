import type { BrowserContext } from "@playwright/test";

// Building pictures belong to the analytics service, which no test run has. The
// box is larger than any slot, so the layout comes from the page's own
// width/height attributes and object-fit, as with a real picture.
const PICTURE = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="720" viewBox="0 0 1024 720"><rect width="1024" height="720" fill="#8a94a0"/><path d="M0 0L1024 720M1024 0L0 720" stroke="#eef0f2" stroke-width="6"/></svg>`;

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Stubs the pictures and cuts every non-local request: with NEXT_PUBLIC_SITE_URL
 * set, the pages name the production origin for their pictures, and a test must
 * never reach it. `/_next/image` is stubbed too, because behind it the local
 * server would fetch the same origin.
 */
export async function isolateNetwork(context: BrowserContext) {
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.protocol === "data:" || url.protocol === "blob:")
      return route.continue();
    if (
      url.pathname === "/_next/image" ||
      /^\/mfe\/analytics\/.*\.(jpe?g|png|webp|avif)$/i.test(url.pathname)
    )
      return route.fulfill({ contentType: "image/svg+xml", body: PICTURE });
    if (LOCAL.has(url.hostname)) return route.continue();
    return route.abort("blockedbyclient");
  });
}
