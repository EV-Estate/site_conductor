import { scroll, type AnimationPlaybackControls } from "motion";

type TargetScroll = Required<
  Pick<NonNullable<Parameters<typeof scroll>[1]>, "target" | "offset">
>;

/**
 * `scroll()` for an animation tied to a target. motion 12.40 puts such a pair on
 * a ViewTimeline and then reads it without the range, so "start start" to "end
 * start" runs from halfway. The callback form measures the target itself.
 */
export function scrollLinked(
  animation: AnimationPlaybackControls,
  options: TargetScroll
) {
  animation.pause();
  return scroll((progress: number) => {
    animation.time = animation.duration * progress;
  }, options);
}
