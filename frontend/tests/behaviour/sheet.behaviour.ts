import { expect, openHome, scrollTo, test, topOf } from "./support";

const PARTS = [
  {
    step: "identity card",
    figure: /identity card and a key/,
    key: "ArrowDown",
    says: /^(Sign-in key|Identity check|Ready):/,
  },
  {
    step: "units floor",
    figure: /floor divided into 28 units/,
    key: "ArrowDown",
    says: /^(Posted NAV|Unit|Subscription):/,
  },
  {
    step: "NAV line",
    figure: /line over time/,
    key: "ArrowDown",
    says: /^(NAV line|Report|Payout):/,
  },
] as const;

for (const { step, figure, key, says } of PARTS) {
  test(`the ${step} drawing names its parts from the keyboard`, async ({
    page,
  }) => {
    await openHome(page);
    await scrollTo(page, await topOf(page, "#how"));
    const drawing = page.getByRole("group", { name: figure });
    const caption = page
      .locator("#how li")
      .filter({ has: drawing })
      .locator(".cap3");
    const rest = await caption.innerText();

    await drawing.focus();
    await page.keyboard.press(key);
    await expect(caption).toHaveText(says);
    const first = await caption.innerText();

    await page.keyboard.press(key);
    await expect(caption).toHaveText(says);
    await expect(caption).not.toHaveText(first);

    await drawing.blur();
    await expect(caption).toHaveText(rest);
  });
}

test("left and right arrows change the number of units, and it is announced", async ({
  page,
}) => {
  await openHome(page);
  await scrollTo(page, await topOf(page, "#how"));
  const drawing = page.getByRole("group", {
    name: /floor divided into 28 units/,
  });
  const said = drawing.locator("[aria-live]");
  await drawing.focus();
  await page.keyboard.press("ArrowRight");
  await expect(said).toHaveText(/^\d+ units?$/);
  const before = parseInt(await said.innerText(), 10);

  await page.keyboard.press("ArrowLeft");

  await expect(said).toHaveText(new RegExp(`^${before - 1} units?$`));
});

test("the whitepaper book closes and opens with Enter", async ({ page }) => {
  await openHome(page);
  const book = page.getByRole("button", { name: /^The report, a drawing/ });
  await scrollTo(page, await topOf(page, "#whitepaper"));
  await book.scrollIntoViewIfNeeded();
  // It opens by itself once in view; wait for that, so that Enter is the only actor.
  await expect(book).toHaveAttribute("aria-expanded", "true");

  await book.focus();
  await page.keyboard.press("Enter");
  await expect(book).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter");
  await expect(book).toHaveAttribute("aria-expanded", "true");
});
