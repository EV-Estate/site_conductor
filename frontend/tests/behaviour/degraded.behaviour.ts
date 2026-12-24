import type { Page } from "@playwright/test";

import { disableWebgl } from "../support/no-webgl";
import { expect, frames, open, openHome, PHONE, test, walk } from "./support";

const SECTIONS = [
  "hero",
  "units",
  "buildings",
  "how",
  "figures",
  "whitepaper",
  "site-plan",
];
const TEXT = SECTIONS.map(
  id => `#${id} :is(h1, h2, h3, p, li, dt, dd, label, figcaption)`
).join(", ");

/** Texts that are on screen now and painted: not hidden, not transparent. */
const readable = (page: Page) =>
  page.evaluate(selector => {
    const seen: number[] = [];
    document.querySelectorAll(selector).forEach((el, i) => {
      const box = el.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight || box.width <= 1) return;
      let opacity = 1;
      for (let node: Element | null = el; node; node = node.parentElement)
        opacity *= Number(getComputedStyle(node).opacity);
      if (getComputedStyle(el).visibility === "visible" && opacity > 0.99)
        seen.push(i);
    });
    return seen;
  }, TEXT);

/** The texts of the page that no scroll position ever showed. */
async function neverShown(page: Page) {
  const seen = new Set<number>();
  const look = async () => {
    for (const i of await readable(page)) seen.add(i);
  };
  // The first pass catches what is pinned and swaps in place (the story's
  // paragraphs); it does not wait for entrances, so the second pass stops at
  // each text it missed until that text has faded in.
  await walk(
    page,
    async () => {
      // Under reduced motion the drawing cross-fades to the next frame, and the
      // story swaps its paragraph only after that fade.
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every(
            a =>
              a.playState !== "running" ||
              a.effect?.getComputedTiming().iterations === Infinity
          )
      );
      await frames(page);
      await look();
    },
    0.25
  );
  const all = page.locator(TEXT);
  const count = await all.count();
  for (let i = 0; i < count; i++) {
    if (seen.has(i) || !(await all.nth(i).isVisible())) continue;
    await all
      .nth(i)
      .evaluate(el =>
        el.scrollIntoView({ block: "center", behavior: "instant" })
      );
    await expect
      .poll(async () => (await look(), seen.has(i)), {
        timeout: 4000,
        intervals: [100],
      })
      .toBe(true)
      // Collected below, so that one failure names every text that stayed hidden.
      .catch(() => {});
  }
  const texts = await page.locator(TEXT).evaluateAll(all =>
    all.map(el => ({
      name: `${el.closest("section")?.id} ${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}"`,
      // A box with no size is a variant for another width (`display: none`).
      laidOut:
        el.getClientRects().length > 0 && el.getBoundingClientRect().width > 1,
    }))
  );
  return texts.filter((t, i) => t.laidOut && !seen.has(i)).map(t => t.name);
}

// Known defect: blocks below the fold start transparent and fade in on scroll,
// also under reduced motion; the approved prototype shows them from the start.
// Remove `test.fail` when it is fixed.
test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test.fail("no heading waits for a scroll to appear", async ({ page }) => {
    await openHome(page);

    await expect(page.locator("#figures h2")).toHaveCSS("opacity", "1", {
      timeout: 2000,
    });
  });
});

/** The strongest contrast inside the box of a hero text once the text itself is gone. */
async function backdropContrast(page: Page, selector: string) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  await page.addStyleTag({
    content: ".sv-hero-text { visibility: hidden !important; }",
  });
  const png = await page.screenshot({ clip: box });
  return page.evaluate(async data => {
    const image = await createImageBitmap(
      await (await fetch(`data:image/png;base64,${data}`)).blob()
    );
    const context = new OffscreenCanvas(image.width, image.height).getContext(
      "2d"
    )!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let low = 255;
    let high = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const grey =
        0.299 * pixels[i]! + 0.587 * pixels[i + 1]! + 0.114 * pixels[i + 2]!;
      low = Math.min(low, grey);
      high = Math.max(high, grey);
    }
    return (high + 13) / (low + 13);
  }, png.toString("base64"));
}

// Known defect: without WebGL the poster's towers run under the headline; in the
// approved prototype they stay clear of it. Remove `test.fail` when it is fixed.
test.describe("poster at 1280x720", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test.fail("leaves the headline on plain paper", async ({ page }) => {
    await disableWebgl(page);
    await openHome(page);

    expect(await backdropContrast(page, "#hero h1")).toBeLessThan(2);
  });
});

test("with motion allowed, the smooth-scroll library drives the page", async ({
  page,
}) => {
  await openHome(page);
  // The control for the reduced-motion test below: the marker it relies on exists.
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
});

for (const [width, use] of [
  ["1440", {}],
  ["390", PHONE],
] as const) {
  test.describe(`reduced motion at ${width}px`, () => {
    test.use({ ...use, contextOptions: { reducedMotion: "reduce" } });

    test("runs no smooth-scroll library and leaves no content hidden", async ({
      page,
    }) => {
      await openHome(page);

      await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
      expect(await neverShown(page)).toEqual([]);
    });
  });

  test.describe(`without WebGL at ${width}px`, () => {
    test.use(use);

    test("the hero prints the poster and keeps all of its text", async ({
      page,
    }) => {
      await disableWebgl(page);
      const poster = page.waitForResponse(r =>
        r.url().includes("survey-poster")
      );
      await open(page, "/");

      await expect(page.locator(".survey")).toHaveAttribute(
        "data-scene",
        "flat"
      );
      expect((await poster).ok()).toBe(true);
      const hero = page.locator("#hero");
      await expect(hero).toHaveCSS("background-image", /survey-poster/);
      await expect(page.locator("canvas.sv-canvas")).toBeHidden();
      await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport({
        ratio: 1,
      });
      await expect(hero.getByText(/EV Estate is a fund/)).toBeInViewport({
        ratio: 1,
      });
      await expect(
        hero.getByRole("link", { name: "Open the cabinet" })
      ).toBeInViewport({ ratio: 1 });
      await expect(
        hero.getByRole("link", { name: "Read the whitepaper" })
      ).toBeVisible();
      await expect(
        hero.getByText("Illustration, simplified and not to scale")
      ).toBeVisible();
    });

    test("every section stays readable", async ({ page }) => {
      await disableWebgl(page);
      await openHome(page);

      expect(await neverShown(page)).toEqual([]);
    });
  });
}
