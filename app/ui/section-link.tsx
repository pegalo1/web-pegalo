'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';
import { sectionRoutes } from '../site-routes.mjs';

export function focusSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  // Sticky cards must be measured in their original place in the document.
  // Measuring their current stuck position sends returning visitors too far down.
  const position = section.style.position;
  section.style.position = 'static';
  const top = section.getBoundingClientRect().top + window.scrollY;
  section.style.position = position;
  const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
  window.scrollTo({ top: Math.max(0, top - margin), behavior: 'instant' });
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
          focusSection(route.id);
        }
      }}
    />
  );
}
