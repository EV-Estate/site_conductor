import type { Page } from "@playwright/test";

import {
  expect,
  open,
  openHome,
  overflowX,
  PHONE,
  test,
  walk,
} from "./support";

for (const width of [1920, 1440, 390]) {
  test.describe(`at ${width}px`, () => {
    test.use(
      width === 390
        ? PHONE
        : { viewport: { width, height: width === 1920 ? 1080 : 900 } }
    );

    for (const path of ["/", "/ru", "/buildings/tms", "/team"]) {
      test(`${path} never scrolls sideways`, async ({ page }) => {
        await open(page, path);

        await walk(page, async () =>
          expect(await overflowX(page)).toBeLessThanOrEqual(0)
        );
      });
    }
  });
}

/** Rendered text smaller than 12px on screen, SVG text included. */
const tooSmall = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      const text = node.textContent?.trim();
      if (!el || !text || el.closest("script, style, noscript, .sr-only"))
        continue;
      if (
        !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      )
        continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) continue;
      const scale =
        el instanceof SVGGraphicsElement
          ? Math.abs(el.getScreenCTM()?.a ?? 1)
          : 1;
      const size = parseFloat(getComputedStyle(el).fontSize) * scale;
      if (size < 11.95)
        found.push(
          `${size.toFixed(1)}px "${text.slice(0, 30)}" in .${el.getAttribute("class")}`
        );
    }
    return found;
  });

for (const [width, use] of [
  ["1440", {}],
  ["390", PHONE],
] as const) {
  test.describe(`text size at ${width}px`, () => {
    test.use(use);

    for (const path of ["/", "/buildings/tms"]) {
      test(`${path} renders no text below 12px`, async ({ page }) => {
        if (path === "/") await openHome(page);
        else await open(page, path);
        const found = new Set<string>();

        await walk(page, async () => {
          for (const line of await tooSmall(page)) found.add(line);
        });

        expect([...found]).toEqual([]);
      });
    }
  });
}
