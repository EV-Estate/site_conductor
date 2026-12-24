/** The waterline over the footer: three waves drifting at their own speeds. */
export function FooterTide() {
  return (
    <div className="tide" aria-hidden="true">
      <svg viewBox="0 0 1920 48" preserveAspectRatio="none">
        <path d="M0 10q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0q60 -9 120 0t120 0" />
        <path
          className="crest"
          d="M0 20q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0q60 -11 120 0t120 0"
        />
        <path
          className="water"
          d="M0 32q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0q60 -12 120 0t120 0V48H0Z"
        />
      </svg>
    </div>
  );
}
