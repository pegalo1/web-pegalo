'use client';
import SectionLink from '../ui/section-link';

import Image from 'next/image';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { ManagedProduct as Product } from './content-policy';
import { productPath } from './product-links';
import { presentationBadges } from './product-presentations';
import PegaloName from '../ui/pegalo-name';

type CatalogSectionProps = {
  catalogUnavailable: boolean;
  brand: string;
  setBrand: (value: string) => void;
  useLine: string;
  setUseLine: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  query: string;
  setQuery: (value: string) => void;
  visible: Product[];
  catalogProducts: Product[];
  shownProducts: Product[];
  visibleCount: number;
  setVisibleCount: Dispatch<SetStateAction<number>>;
  onQuoteOpen: () => void;
};

export default function CatalogSection({
  catalogUnavailable,
  brand,
  setBrand,
  useLine,
  setUseLine,
  category,
  setCategory,
  query,
  setQuery,
  visible,
  catalogProducts,
  shownProducts,
  visibleCount,
  setVisibleCount,
  onQuoteOpen,
}: CatalogSectionProps) {
  const brands = [...new Set(catalogProducts.map((product) => product.brand))];
  const useLines = [
    ...new Set(catalogProducts.flatMap((product) => product.useLines)),
  ];
  const categories = [
    ...new Set(catalogProducts.map((product) => product.category)),
  ];

  return (
    <section className="catalog section" id="catalogo" tabIndex={-1}>
      <div className="section-heading" data-reveal>
        <p className="eyebrow">EXPLORÁ EL CATÁLOGO</p>
        <h2>
          Soluciones
          <br />
          <span>para cada aplicación.</span>
        </h2>
        <p>
          Encontrá los productos que mejor se adaptan
          <br />a tu negocio y armá tu consulta.
        </p>
      </div>
      {catalogUnavailable ? (
        <div className="catalog-unavailable" aria-live="polite">
          <h3>No pudimos cargar los productos.</h3>
          <p>
            Reintentá cargar el catálogo o escribinos para consultar
            disponibilidad y condiciones.
          </p>
          <div className="catalog-recovery-actions">
            <button className="button" onClick={() => window.location.reload()}>
              Reintentar
            </button>
            <button className="button" onClick={() => onQuoteOpen()}>
              Consultar a ventas
            </button>
            <SectionLink href="/descargas">Ver folleto</SectionLink>
          </div>
        </div>
      ) : (
        <>
          <div className="catalog-tools">
            <div className="catalog-filters">
              <label className="catalog-filter">
                <span>Marca</span>
                <select
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                >
                  <option value="Todos">Todas</option>
                  {brands.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="catalog-filter">
                <span>Línea de uso</span>
                <select
                  value={useLine}
                  onChange={(event) => setUseLine(event.target.value)}
                >
                  <option value="Todos">Todas</option>
                  {useLines.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="catalog-filter">
                <span>Tipo de producto</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="Todos">Todas</option>
                  {categories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="search">
              <Search size={18} />
              <input
                type="search"
                aria-label="Buscar productos"
                placeholder="¿Qué estás buscando?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
          <div className="catalog-summary">
            <output className="result-count">
              Mostrando {shownProducts.length} de {visible.length} productos
            </output>
            {(category !== 'Todos' ||
              useLine !== 'Todos' ||
              brand !== 'Todos' ||
              query) && (
              <button
                type="button"
                onClick={() => {
                  setCategory('Todos');
                  setUseLine('Todos');
                  setBrand('Todos');
                  setQuery('');
                }}
              >
                Limpiar filtros
              </button>
            )}
            <span>
              Seleccioná los productos sobre los que querés consultar.
            </span>
          </div>
          <p className="catalog-brochure-link">
            <a href="/documentos/folleto-pegalo-comprimido.pdf" target="_blank" rel="noreferrer">
              Ver folleto de Pegalo (PDF)
            </a>
          </p>
          <div className="product-grid" id="catalog-product-grid">
            {visible.map((p, index) => (
              <article
                className="product-card"
                key={p.id}
                style={index >= visibleCount ? { display: 'none' } : undefined}
              >
                <Link
                  className="product-open"
                  href={productPath(p)}
                  aria-label={'Ver ' + p.name}
                >
                  <div className="product-image">
                    <span className="product-line">
                      {p.brand === 'Pegalo' ? <PegaloName /> : p.brand}
                    </span>
                    <Image
                      unoptimized
                      width={500}
                      height={500}
                      src={p.image || '/product-placeholder.svg'}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="product-info">
                    <h3>{p.name}</h3>
                    <span className="product-application">{p.use}</span>
                    <div
                      className="presentation-badges"
                      aria-label="Presentaciones disponibles"
                    >
                      {presentationBadges(p).map((presentation) => (
                        <span key={presentation}>{presentation}</span>
                      ))}
                    </div>
                  </div>
                </Link>
                <Link className={'add-product'} href={productPath(p)}>
                  <Plus size={16} /> Elegir y agregar
                </Link>
              </article>
            ))}
          </div>
          {visible.length > 4 && (
            <div className="catalog-more">
              <button
                type="button"
                className="story-button"
                aria-controls="catalog-product-grid"
                onClick={() => {
                  if (shownProducts.length < visible.length) {
                    setVisibleCount((count) =>
                      Math.min(count + 4, visible.length),
                    );
                  } else {
                    setVisibleCount(4);
                    requestAnimationFrame(() => {
                      const catalog = document.getElementById('catalogo');
                      if (!catalog) return;
                      catalog.focus({ preventScroll: true });
                      const top =
                        catalog.getBoundingClientRect().top +
                        window.scrollY -
                        100;
                      window.scrollTo({
                        top: Math.max(0, top),
                        behavior: window.matchMedia(
                          '(prefers-reduced-motion: reduce)',
                        ).matches
                          ? 'instant'
                          : 'smooth',
                      });
                    });
                  }
                }}
              >
                {shownProducts.length < visible.length
                  ? 'Ver más productos'
                  : 'Ver menos'}
              </button>
            </div>
          )}
          {!visible.length && (
            <div className="no-results">
              <h3>No encontramos ese producto.</h3>
              <p>Probá con otro nombre o consultanos por lo que necesitás.</p>
              <button
                className="button"
                onClick={() => {
                  setQuery('');
                  setBrand('Todos');
                  setUseLine('Todos');
                  setCategory('Todos');
                }}
              >
                Ver todos los productos
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
