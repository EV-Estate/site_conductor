// uikit 1.0 made EV's navy look opt-in through `data-theme="oldschool"`. This
// site keeps that look as its default without the attribute, because a
// `.light` wrapper (the survey sheet) inside an attributed `<html>` would take
// Oldschool too. Adding `:root` to the rule that uikit ships keeps its values
// the single source.
// Quotes are optional: the production build minifies the sheet before this
// plugin sees it, and `[data-theme=oldschool]` then has none.
const OLDSCHOOL = /^:where\(\[data-theme=["']?oldschool["']?\]/;
const PALETTE = /\[data-brand=["']?ev["']?\]/;

/** @type {import('postcss').PluginCreator<void>} */
module.exports = () => ({
  postcssPlugin: "evinvest-default-oldschool",
  OnceExit(root) {
    let patched = 0;
    let hasPalette = false;
    root.walkRules(rule => {
      if (PALETTE.test(rule.selector)) hasPalette = true;
      if (!OLDSCHOOL.test(rule.selector)) return;
      rule.selector = rule.selector.replace(":where(", ":where(:root, ");
      patched += 1;
    });
    // A uikit that renames the rule must fail the build, not repaint the site.
    if (hasPalette && patched === 0)
      throw root.error("uikit's Oldschool rule not found");
  },
});
module.exports.postcss = true;
