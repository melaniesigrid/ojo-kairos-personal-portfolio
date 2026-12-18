import type { ReactNode } from 'react';

// In-page links scroll through the motion loop (see animation/motion.js), so they carry
// data-scroll instead of an href.
function ScrollLink({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a className={className} data-scroll={to} role="link" tabIndex={0}>
      <span className="rv">
        <span>{children}</span>
      </span>
    </a>
  );
}

export default function Navigation() {
  return (
    <nav className="nav" aria-label="Primary">
      <ScrollLink to="#top" className="nav__item nav__item--l">
        Melanie Baratto
      </ScrollLink>
      <ScrollLink to="#work" className="nav__item nav__item--c">
        Selected Work
      </ScrollLink>
      <span className="nav__item nav__item--r">
        <ScrollLink to="#top" className="nav__top">
          Top ↑
        </ScrollLink>
        <ScrollLink to="#about">About</ScrollLink>
        <ScrollLink to="#contact">Contact</ScrollLink>
      </span>
    </nav>
  );
}
