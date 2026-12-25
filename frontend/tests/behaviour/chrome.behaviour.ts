import type { Page } from "@playwright/test";

import {
  CABINET,
  expect,
  open,
  openHome,
  overflowX,
  PHONE,
  scrollTo,
  test,
  topOf,
} from "./support";

/**
 * The contrast between the lightest and the darkest pixels inside an element's
 * box as it is painted: what a reader gets, whatever layers make up the backdrop.
 */
async function paintedContrast(page: Page, selector: string) {
  const png = await page
    .locator(selector)
    .first()
    .screenshot({ animations: "disabled" });
  return page.evaluate(async data => {
    const image = await createImageBitmap(
      await (await fetch(`data:image/png;base64,${data}`)).blob()
    );
    const context = new OffscreenCanvas(image.width, image.height).getContext(
      "2d"
    )!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    const linear = (c: number) =>
      c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
    const light: number[] = [];
    for (let i = 0; i < pixels.length; i += 4)
      light.push(
        0.2126 * linear(pixels[i]!) +
          0.7152 * linear(pixels[i + 1]!) +
          0.0722 * linear(pixels[i + 2]!)
      );
    light.sort((a, b) => a - b);
    const at = (q: number) => light[Math.floor((light.length - 1) * q)]!;
    return (at(0.99) + 0.05) / (at(0.01) + 0.05);
  }, png.toString("base64"));
}

const LOGO = 'header [data-slot="header-logo"] svg';
const NAV_LINK = "header nav a[href$='#how']";

for (const path of ["/", "/buildings/tms", "/team"]) {
  test(`the header reads against ${path} at the top and after scrolling back`, async ({
    page,
  }) => {
    await open(page, path);
    for (const selector of [LOGO, NAV_LINK])
      expect(await paintedContrast(page, selector), selector).toBeGreaterThan(
        4.5
      );

    await scrollTo(page, 1600);
    await scrollTo(page, 1300);
    const logo = page
      .getByRole("banner")
      .getByRole("link", { name: "EV Estate — home" });
    await expect(logo).toBeInViewport({ ratio: 1 });
    await expect(page.locator(LOGO)).toBeInViewport({ ratio: 1 });
    await expect.poll(() => paintedContrast(page, LOGO)).toBeGreaterThan(4.5);
    await expect
      .poll(() => paintedContrast(page, NAV_LINK))
      .toBeGreaterThan(4.5);
  });
}

test("the header's brand is the mark alone, on a target a thumb can hit", async ({
  page,
}) => {
  await open(page, "/");
  const brand = page
    .getByRole("banner")
    .getByRole("link", { name: "EV Estate — home" });

  await expect(brand).toHaveText("");
  const box = await brand.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
});

test("the header leaves on the way down and returns on the way up", async ({
  page,
}) => {
  await openHome(page);
  const logo = page
    .getByRole("banner")
    .getByRole("link", { name: "EV Estate — home" });
  await expect(logo).toBeInViewport();
  const how = await topOf(page, "#how");

  await scrollTo(page, how);
  await scrollTo(page, how + 400);
  await expect(logo).not.toBeInViewport();

  await scrollTo(page, how + 200);
  await expect(logo).toBeInViewport({ ratio: 1 });
});

test("a keyboard reader gets the hidden header back with its focus", async ({
  page,
}) => {
  await open(page, "/team");
  await scrollTo(page, 400);
  await scrollTo(page, 900);
  const logo = page
    .getByRole("banner")
    .getByRole("link", { name: "EV Estate — home" });
  await expect(logo).not.toBeInViewport();

  await logo.focus();
  await page.keyboard.press("Tab");

  await expect(
    page.getByRole("banner").getByRole("link", { name: "Buildings" })
  ).toBeFocused();
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Buildings" })
  ).toBeInViewport({ ratio: 1 });
});

test.describe("on a phone", () => {
  test.use(PHONE);

  test("the menu opens without a sideways scroll and Escape returns focus", async ({
    page,
  }) => {
    await open(page, "/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    const menu = page.getByRole("complementary", { name: "Site menu" });

    // The toggle is wired after hydration; a click before that is a no-op.
    await expect(async () => {
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true", {
        timeout: 500,
      });
    }).toPass();

    await expect(menu.getByRole("link", { name: "Team" })).toBeInViewport({
      ratio: 1,
    });
    expect(await overflowX(page)).toBeLessThanOrEqual(0);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  // The dock is a bare wrapper around one link: it has no role or name of its
  // own, so it is the cabinet link that is in no header and in no page content.
  const dock = (page: Page) =>
    page.locator('a[data-cta="cabinet"]:not(header a, section a, main a)');

  test("the dock button is away in the hero, the showcase and the closing screen", async ({
    page,
  }) => {
    await openHome(page);

    await expect(dock(page)).toBeHidden();
    await scrollTo(page, await topOf(page, "#buildings", 0.3));
    await expect(dock(page)).not.toBeInViewport();
    await scrollTo(page, await topOf(page, "#site-plan"));
    await expect(dock(page)).not.toBeInViewport();
    await scrollTo(page, 1_000_000);
    await expect(dock(page)).not.toBeInViewport();
  });

  // Screens past the section's top. The whitepaper is taken on its way in: at
  // its top the closing screen already shows under it, and that hides the dock.
  for (const [section, offset] of [
    ["#units", 0.3],
    ["#how", 0],
    ["#figures", 0],
    ["#whitepaper", -0.3],
  ] as const) {
    test(`the dock button is at the thumb in ${section}`, async ({ page }) => {
      await openHome(page);

      await scrollTo(page, await topOf(page, section, offset));

      await expect(dock(page)).toBeInViewport({ ratio: 1 });
      await expect(dock(page)).toHaveAttribute("href", CABINET);
      await expect(dock(page)).toHaveAttribute("data-cta", "cabinet");
    });
  }
});

test("the first tab stop skips to the content", async ({ page }) => {
  await open(page, "/");

  await page.keyboard.press("Tab");

  await expect(page.locator(":focus")).toHaveText(/skip to content/i, {
    timeout: 2000,
  });
});

for (const [name, selector] of [
  ["hero", "#hero"],
  ["closing screen", "#site-plan"],
] as const) {
  test(`the ${name} button leads to the cabinet`, async ({ page }) => {
    await openHome(page);

    const button = page
      .locator(selector)
      .getByRole("link", { name: "Open the cabinet" });

    await expect(button).toHaveAttribute("href", CABINET);
    await expect(button).toHaveAttribute("data-cta", "cabinet");
  });
}
