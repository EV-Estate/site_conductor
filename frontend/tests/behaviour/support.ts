import { expect, test as base, type Page } from "@playwright/test";

import { isolateNetwork } from "../support/network";

export { expect };

export const CABINET = "https://invest.evinvest.ltd/cabinet";
export const PHONE = {
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
};

/** Every test runs cut off from the network and fails on an uncaught page error. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ context }, use) => {
      await isolateNetwork(context);
      const errors: string[] = [];
      context.on("weberror", e => errors.push(e.error().message));
      await use();
      expect(errors, "uncaught errors on the page").toEqual([]);
    },
    { auto: true },
  ],
});

export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}

/** The home page with its drawing mounted (or given up), so scrolling is settled. */
export async function openHome(page: Page, path = "/") {
  await open(page, path);
  await expect(page.locator(".survey")).toHaveAttribute(
    "data-scene",
    /drawn|flat/,
    { timeout: 30_000 }
  );
}

export const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>(r =>
        requestAnimationFrame(() => requestAnimationFrame(() => r()))
      )
  );

export async function scrollTo(page: Page, y: number) {
  await page.evaluate(top => window.scrollTo({ top, behavior: "instant" }), y);
  await frames(page);
}

/** The document position of `selector`, plus `offset` screens. */
export const topOf = (page: Page, selector: string, offset = 0) =>
  page
    .locator(selector)
    .evaluate(
      (el, screens) =>
        el.getBoundingClientRect().top +
        window.scrollY +
        window.innerHeight * screens,
      offset
    );

/** Calls `visit` at every step from the top of the page to its end. */
export async function walk(page: Page, visit: () => Promise<void>, step = 0.5) {
  const { height, screen } = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    screen: window.innerHeight,
  }));
  for (let y = 0; y < height; y += screen * step) {
    await scrollTo(page, y);
    await visit();
  }
}

export const overflowX = (page: Page) =>
  page.evaluate(
    () =>
      Math.max(
        document.documentElement.scrollWidth,
        document.body.scrollWidth
      ) - document.documentElement.clientWidth
  );
