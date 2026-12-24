import Link from "next/link";
import type { LocalizedNavEntry } from "./nav-items";

// A target owned by another app (the cabinet) is a full document load;
// everything else keeps `next/link`'s prefetch and soft navigation.
export function FooterLinks({
  links,
  className,
}: {
  links: readonly LocalizedNavEntry[];
  className?: string;
}) {
  return (
    <ul className={className}>
      {links.map(link => {
        const L = link.hard ? "a" : Link;
        return (
          <li key={link.label}>
            <L
              href={link.href}
              className="inline-flex min-h-11 items-center underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {link.label}
            </L>
          </li>
        );
      })}
    </ul>
  );
}
