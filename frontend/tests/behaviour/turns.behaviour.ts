import type { Page } from "@playwright/test";

import { expect, open, scrollTo, test } from "./support";

const turns = (page: Page) =>
  page.getByRole("navigation", { name: "Other buildings" });

/** How much of the two rows is shown: the words and every floor drawn. */
const opacities = (page: Page) =>
  turns(page).evaluate(nav =>
    Array.from(
      nav.querySelectorAll("[data-pop], [data-floor]"),
      part => getComputedStyle(part).opacity
    )
  );

const shown = async (page: Page) =>
  (await opacities(page)).every(value => value === "1");

const atEnd = (page: Page) => scrollTo(page, 1e6);

test("the neighbour rows wait for the reader, then draw themselves", async ({
  page,
}) => {
  await open(page, "/buildings/calla");
  // Longer than the stylesheet's fallback for a script that never ran.
  await page.waitForTimeout(3000);
  expect((await opacities(page)).every(value => value === "0")).toBe(true);

  await atEnd(page);
  await expect.poll(() => shown(page)).toBe(true);
});

test("a neighbour row answers the pointer", async ({ page }) => {
  await open(page, "/buildings/calla");
  await atEnd(page);
  const row = turns(page).getByRole("link").first();
  const name = row.locator("strong");

  await row.hover();
  await expect(name).toHaveCSS("translate", "10px");
  await expect(row.locator(".mini svg")).toHaveCSS("translate", "0px -4px");
  await expect(row.locator(".fill")).toHaveCSS(
    "transform",
    /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/
  );
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the neighbour rows are there at once and do not move", async ({
    page,
  }) => {
    await open(page, "/buildings/calla");
    expect(await shown(page)).toBe(true);

    await atEnd(page);
    const row = turns(page).getByRole("link").first();
    await row.hover();
    await expect(row.locator("strong")).toHaveCSS("translate", "none");
  });
});
