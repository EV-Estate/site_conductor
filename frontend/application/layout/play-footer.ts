import { animate, inView, stagger } from "motion";

import { EASE, reducedMotion } from "@/shared/ui/motion";

/**
 * The footer draws itself once it is in view: the frame, then the dividers, then
 * the words, the risk line last. Its waves drift only while it is on screen.
 * Under reduced motion nothing is hidden. Returns the cleanup.
 */
export function playFooter(footer: HTMLElement): () => void {
  const watch = new IntersectionObserver(([entry]) => {
    footer.toggleAttribute("data-seen", !!entry?.isIntersecting);
  });
  watch.observe(footer);
  if (reducedMotion()) return () => watch.disconnect();

  const all = (selector: string) =>
    Array.from(footer.querySelectorAll<HTMLElement>(selector));
  const tide = all(".tide");
  const wide = all(".ftr-fr.t, .ftr-fr.b");
  const tall = all(".ftr-fr.l, .ftr-fr.r");
  const across = all(".hr");
  const down = all(".vr");
  const words = all("[data-rise]:not(.ftr-risk [data-rise])");
  const risk = all(".ftr-risk [data-rise]");
  const logo = all(".ftr-logo");

  const faded = [...tide, ...words, ...risk];
  faded.forEach(node => (node.style.opacity = "0"));
  [...wide, ...across].forEach(node => (node.style.transform = "scaleX(0)"));
  [...tall, ...down].forEach(node => (node.style.transform = "scaleY(0)"));

  const runs: { stop: () => void }[] = [];
  const timed = (delay: number, gap = 0.05, duration = 0.7) => ({
    duration,
    delay: stagger(gap, { startDelay: delay }),
    ease: EASE.survey,
  });
  let played = false;
  const stop = inView(
    footer.querySelector(".ftr-block") ?? footer,
    () => {
      if (played) return;
      played = true;
      runs.push(
        animate(tide, { opacity: [0, 1], y: [22, 0] }, timed(0, 0, 1.1)),
        animate(wide, { scaleX: [0, 1] }, timed(0.1)),
        animate(tall, { scaleY: [0, 1] }, timed(0.3)),
        animate(across, { scaleX: [0, 1] }, timed(0.6)),
        animate(down, { scaleY: [0, 1] }, timed(0.7)),
        animate(words, { opacity: [0, 1], y: [10, 0] }, timed(0.75)),
        animate(risk, { opacity: [0, 1], y: [6, 0] }, timed(1.35, 0.1)),
        animate(
          logo,
          { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
          timed(0.8, 0, 0.9)
        )
      );
    },
    { amount: 0.3 }
  );

  return () => {
    watch.disconnect();
    stop();
    runs.forEach(run => run.stop());
    faded.forEach(node => (node.style.opacity = ""));
    [...wide, ...tall, ...across, ...down, ...tide].forEach(
      node => (node.style.transform = "")
    );
    words.concat(risk).forEach(node => (node.style.transform = ""));
    logo.forEach(node => (node.style.clipPath = ""));
  };
}
