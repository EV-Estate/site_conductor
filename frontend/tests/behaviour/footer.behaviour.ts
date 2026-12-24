import type { Locator } from "@playwright/test";

import { expect, open, test } from "./support";

const PAGES = [
  ["Buildings", "/#buildings"],
  ["How it works", "/#how"],
  ["Figures", "/#figures"],
  ["Whitepaper", "/publications/whitepaper"],
] as const;

/** Whether every part that draws itself has come to rest, fully shown. */
const settled = (footer: Locator) =>
  footer.evaluate(node => {
    const parts = node.querySelectorAll(
      "[data-rise], .ftr-fr, .hr, .vr, .tide"
    );
    return Array.from(parts).every(part => {
      const style = getComputedStyle(part);
      return (
        style.opacity === "1" &&
        ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(style.transform)
      );
    });
  });

const wave = (footer: Locator) =>
  footer
    .locator(".tide path")
    .first()
    .evaluate(path => {
      const style = getComputedStyle(path);
      return `${style.animationName} ${style.animationPlayState}`;
    });

test("the footer is the drawing's title block and nothing else", async ({
  page,
}) => {
  await open(page, "/");
  const footer = page.getByRole("contentinfo");

  await expect(footer.getByRole("term")).toHaveText([
    "Project",
    "Drawing",
    "Scale",
    "Figures as of",
    "Pages",
    "Risk",
  ]);
  await expect(footer.getByRole("definition")).toContainText([
    "Expected Value Investment",
    "Site plan",
    "Not to scale",
    /\d{4}/,
    "Whitepaper",
    "You can lose money when you invest.",
  ]);
  await expect(footer.getByRole("textbox")).toHaveCount(0);
  await expect(footer.getByRole("link")).toHaveCount(PAGES.length);
  for (const [name, href] of PAGES)
    await expect(footer.getByRole("link", { name })).toHaveAttribute(
      "href",
      href
    );
});

test("each footer link reaches its target", async ({ page }) => {
  for (const [name, href] of PAGES) {
    await open(page, "/team");
    await page.getByRole("contentinfo").getByRole("link", { name }).click();
    await expect.poll(() => page.url()).toMatch(new RegExp(`${href}$`));
  }
});

test("a page that is not a drawing names no drawing and no scale", async ({
  page,
}) => {
  await open(page, "/team");

  await expect(page.getByRole("contentinfo").getByRole("term")).toHaveText([
    "Project",
    "Figures as of",
    "Pages",
    "Risk",
  ]);
});

test("the footer draws itself when it comes into view, on every page", async ({
  page,
}) => {
  await open(page, "/team");
  const footer = page.getByRole("contentinfo");
  await expect.poll(() => settled(footer)).toBe(false);
  expect(await wave(footer)).toBe("tide paused");

  await footer.scrollIntoViewIfNeeded();
  await expect.poll(() => settled(footer)).toBe(true);
  expect(await wave(footer)).toBe("tide running");

  // The footer outlives a client navigation and draws again on the next page.
  await footer.getByRole("link", { name: "Whitepaper" }).click();
  await page.waitForURL(/whitepaper$/);
  await footer.scrollIntoViewIfNeeded();
  await expect.poll(() => settled(footer)).toBe(true);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the footer is all there at once and its water is still", async ({
    page,
  }) => {
    await open(page, "/buildings/tms");
    const footer = page.getByRole("contentinfo");

    expect(await settled(footer)).toBe(true);
    expect(await wave(footer)).toMatch(/^none /);
  });
});
