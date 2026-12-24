import { animate } from "motion";

import { EASE } from "@/shared/ui/motion";
import { all, one, track, type MountDiagram } from "./diagram";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;

export const mountIdentity: MountDiagram = (svg, { still }) => {
  const motion = track();
  return {
    play() {
      if (still) return;
      // The key slides in as one group, so its paths are not stroked separately.
      motion.ink(all(svg, "[data-ink]:not([data-key] *)"));
      motion.fade(all(svg, "[data-fade]"), 0.9);
      const key = one(svg, "[data-key]");
      motion.keep(
        animate(
          key,
          { opacity: [0, 1], x: [46, 0] },
          { duration: 0.9, delay: 0.7, ease: EASE.survey }
        )
      );
      motion.keep(animate(all(key, "path"), { opacity: 1 }, { duration: 0 }));
      motion.keep(
        animate(
          one(svg, ".seal"),
          { opacity: [0, 1], scale: [0.4, 1] },
          { ...SPRING, delay: 1.5 }
        )
      );
      motion.ink([one(svg, ".tick")], 0, 1.65);
      motion.pulse(svg);
    },
    destroy: motion.finish,
  };
};
