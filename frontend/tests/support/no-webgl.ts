import type { Page } from "@playwright/test";

/** A browser that refuses every WebGL context, as with WebGL disabled. */
export const disableWebgl = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      ...rest: unknown[]
    ) {
      return id.startsWith("webgl")
        ? null
        : Reflect.apply(original, this, [id, ...rest]);
      // `getContext` is overloaded per context id, which one wrapper cannot spell.
    } as typeof original;
  });
