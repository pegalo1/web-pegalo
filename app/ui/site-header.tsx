'use client';

import { useEffect, useRef, useState } from 'react';
import SectionLink from './section-link';
import { sectionRoutes } from '../site-routes.mjs';
import { Menu, X } from 'lucide-react';

export const navigation = sectionRoutes.map(({ label, id }) => [label, id]);

export default function SiteHeader({
  quoteCount = 0,
  onQuote,
  menu: controlledMenu,
  onMenuChange,
  activeSection,
}: {
  quoteCount?: number;
  onQuote?: () => void;
  menu?: boolean;
  onMenuChange?: (open: boolean) => void;
  activeSection?: string;
}) {
  const [localMenu, setLocalMenu] = useState(false);
  const menu = controlledMenu ?? localMenu;
  const setMenu = onMenuChange ?? setLocalMenu;
  const toggle = useRef<HTMLButtonElement>(null);
  const href = (id: string) => sectionRoutes.find((route) => route.id === id)!.path;
  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu, setMenu]);
  const quoteLabel = (
    <>
      {quoteCount > 0 ? 'Tu consulta' : 'Armar consulta'}{' '}
      {quoteCount > 0 && (
        <span className="nav-quote-count">{quoteCount}</span>
      )}{' '}
    </>
  );
  const quoteClass = 'header-cta' + (quoteCount > 0 ? ' has-products' : '');
  return (
    <>
      <header className="header">
        <SectionLink
          href={href('inicio')}
          className="logo"
          aria-label="Pegalo, inicio"
        >
          <span className="pegalo-wordmark" aria-hidden="true">
            PEGALO<sup className="pegalo-registered">®</sup>
          </span>
        </SectionLink>
        <nav aria-label="Navegación principal">
          {navigation.map(([label, id]) => (
            <SectionLink
              key={id}
              href={href(id)}
              aria-current={activeSection === id ? 'location' : undefined}
            >
              {label}
            </SectionLink>
          ))}
        </nav>
        {onQuote ? (
          <button className={quoteClass} onClick={onQuote}>
            {quoteLabel}
          </button>
        ) : (
          <SectionLink href="/productos?consulta=1" className={quoteClass}>
            {quoteLabel}
          </SectionLink>
        )}
        <button
          ref={toggle}
          className="mobile-toggle"
          aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menu}
          aria-controls="mobile-nav"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <div className="scroll-progress" />
      </header>
      {menu && (
        <nav
          className="mobile-nav"
          id="mobile-nav"
          aria-label="Navegación móvil"
        >
          {navigation.map(([label, id]) => (
            <SectionLink key={id} href={href(id)} onClick={() => setMenu(false)}>
              {label}
            </SectionLink>
          ))}
        </nav>
      )}
    </>
  );
}
