/** The plain EV monogram of this site, in the current text colour. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 307 132"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M192 130.678 125.5.5h38.784l51 100.5 51-100.5h39l-66.5 130.178H192Z" />
      <path d="M.5 130.678h167.216L155.109 106H34.216V75h105.057l-11.749-23H34.216V25.5l79.515-.5L101.216.5H.5v130.178Z" />
    </svg>
  );
}
