'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';
import { sectionRoutes } from '../site-routes.mjs';

// Sticky cards must be measured in their original place in the document.
// Measuring their current stuck position sends returning visitors too far down.
function sectionTop(section: HTMLElement) {
  const position = section.style.position;
  section.style.position = 'static';
  const top = section.getBoundingClientRect().top + window.scrollY;
  section.style.position = position;
  const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
  return Math.max(0, top - margin);
}

// Smooth only for moves within the page; a page that opens on a section starts there.
export function focusSection(id: string, smooth = false) {
  const section = document.getElementById(id);
  if (!section) return;
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
  const animate =
    smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate) {
    window.scrollTo({ top: sectionTop(section), behavior: 'instant' });
    return;
  }
  window.scrollTo({ top: sectionTop(section), behavior: 'smooth' });
  // Sections above can change height while the page moves, so check the
  // landing spot once the slide ends and settle on the section if needed.
  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    window.removeEventListener('scrollend', settle);
    window.clearTimeout(fallback);
    const top = sectionTop(section);
    const offset = Math.abs(window.scrollY - top);
    // A large offset means the visitor scrolled away during the slide: leave it.
    if (offset > 2 && offset < 250) {
      window.scrollTo({ top, behavior: 'instant' });
    }
  };
  window.addEventListener('scrollend', settle);
  const fallback = window.setTimeout(settle, 1500);
}

// Keep repeated clicks on the current section useful, including after scrolling.
export default function SectionLink(props: ComponentProps<typeof Link>) {
  const pathname = usePathname();
  return (
    <Link
      {...props}
      scroll={false}
      onClick={(event) => {
        props.onClick?.(event);
        if (
          event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey
        ) return;
        const route = sectionRoutes.find(({ path }) => path === props.href);
        if (route && pathname.replace(/\/$/, '') === route.path) {
          event.preventDefault();
          focusSection(route.id, true);
        }
      }}
    />
  );
}
