'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import SectionLink, { focusSection } from './ui/section-link';
import { sectionRoutes } from './site-routes.mjs';
import { productPath, uniqueProducts } from './catalog/product-links';
import CatalogSection from './catalog/catalog-section';
import QuoteDialog from './quote/quote-dialog';
import PegaloName from './ui/pegalo-name';
import CompanySection from './sections/company-section';
import BusinessSections from './sections/business-sections';
import BusinessStack from './sections/business-stack';
import './styles/business-stack.css';
import './styles/business-sections.css';
import SiteHeader, { navigation } from './ui/site-header';
import SiteFooter from './ui/site-footer';
import type {
  ManagedProduct as Product,
  Distributor,
} from './catalog/content-policy';
import { useQuote } from './quote/use-quote';
import StoryJourney from './sections/story-journey';
import Downloads from './sections/downloads';
import BackToTop from './ui/back-to-top';
import FaqChat from './ui/faq-chat';
import './styles/documents.css';
import './styles/simple-view.css';
import { useSimpleView } from './ui/use-simple-view';

// Each section URL mounts Home again, so this lives outside the component.
// A full page load resets it, which keeps direct visits from animating.
let sectionShown = false;

export default function Home({
  products,
  distributors,
  catalogUnavailable = false,
}: {
  products: Product[];
  distributors: Distributor[];
  catalogUnavailable?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { simple } = useSimpleView();
  const [menu, setMenu] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [brand, updateBrand] = useState('Todos');
  const [useLine, updateUseLine] = useState('Todos');
  const [query, updateQuery] = useState('');
  const setBrand = (value: string) => {
    updateBrand(value);
    setVisibleCount(4);
  };
  const setUseLine = (value: string) => {
    updateUseLine(value);
    setVisibleCount(4);
  };
  const setQuery = (value: string) => {
    updateQuery(value);
    setVisibleCount(4);
  };
  const { ids: quote, setIds: setQuote } = useQuote(products);
  const [category, updateCategory] = useState('Todos');
  const setCategory = (value: string) => {
    updateCategory(value);
    setVisibleCount(4);
  };
  const [activeSection, setActiveSection] = useState('inicio');
  const [quoteOpen, setQuoteOpen] = useState(false);
  useEffect(() => {
    const openLinkedProduct = () => {
      const url = new URL(window.location.href);
      if (url.searchParams.get('consulta') === '1') {
        setQuoteOpen(true);
        url.searchParams.delete('consulta');
        window.history.replaceState(window.history.state, '', url);
      }
      const id = url.searchParams.get('producto');
      const product = products.find((product) => product.id === id);
      if (product) router.replace(productPath(product));
    };
    openLinkedProduct();
    window.addEventListener('popstate', openLinkedProduct);
    return () => window.removeEventListener('popstate', openLinkedProduct);
  }, [products, router]);
  useEffect(() => {
    const legacyRoute = sectionRoutes.find(({ id }) => `#${id}` === window.location.hash)
      ?? (window.location.hash === '#productos' ? sectionRoutes[1] : undefined);
    if (legacyRoute) {
      router.replace(`${legacyRoute.path}${window.location.search}`, { scroll: false });
      return;
    }
    const route = sectionRoutes.find(({ path }) => path === pathname.replace(/\/$/, ''));
    if (!route) return;
    // The first section a visit opens on appears in place; later menu moves slide there.
    const smooth = sectionShown && !simple;
    sectionShown = true;
    const frame = requestAnimationFrame(() => focusSection(route.id, smooth));
    return () => cancelAnimationFrame(frame);
  }, [pathname, router, simple]);
  const catalogProducts = uniqueProducts(products);
  const visible = catalogProducts.filter(
    (p) =>
      (brand === 'Todos' || p.brand === brand) &&
      (useLine === 'Todos' || p.useLines.some((line) => line === useLine)) &&
      (category === 'Todos' || p.category === category) &&
      `${p.name} ${p.brand} ${p.category} ${p.useLines.join(' ')} ${p.use}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes(
          query
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase(),
        ),
  );
  const shownProducts = visible.slice(0, visibleCount);
  const browse = (productBrand: string, productCategory = 'Todos') => {
    setBrand(productBrand);
    setCategory(productCategory);
    setQuery('');
    document.getElementById('catalogo')?.scrollIntoView({
      behavior:
        simple || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
    });
  };
  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        root.current
          ?.querySelector<HTMLButtonElement>('.mobile-toggle')
          ?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);
  useEffect(() => {
    const sections = navigation
      .map(([, id]) => id)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActiveSection(entry.target.id);
      },
      { rootMargin: '-15% 0px -65% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [simple]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (simple) {
      el.classList.remove('motion-ready');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reveals = el.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    reveals.forEach((item) => observer.observe(item));
    el.classList.add('motion-ready');
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const h = window.innerHeight;
      el.style.setProperty('--scroll', String(y));
      el.style.setProperty(
        '--page-progress',
        String(y / Math.max(1, document.documentElement.scrollHeight - h)),
      );
      el.classList.toggle('scrolled', y > 40);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    reduced.addEventListener('change', onScroll);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      reduced.removeEventListener('change', onScroll);
      el.classList.remove('motion-ready');
    };
  }, [simple]);
  useEffect(() => {
    type CatalogTool = {
      name: string;
      description: string;
      inputSchema: object;
      annotations: { readOnlyHint: boolean };
      execute: (input: unknown) => unknown;
    };
    const context = (
      document as Document & {
        modelContext?: {
          registerTool: (
            tool: CatalogTool,
            options: { signal: AbortSignal },
          ) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      void Promise.resolve(
        context.registerTool(
          {
            name: 'search_pegalo_catalog',
            description:
              'Search the public Pegalo catalog by product name or application. Returns product IDs, names, brands, use lines, product types, presentations and uses. Does not add products or send a consultation.',
            inputSchema: {
              type: 'object',
              properties: { query: { type: 'string' } },
              required: ['query'],
              additionalProperties: false,
            },
            annotations: { readOnlyHint: true },
            execute(input) {
              if (
                !input ||
                typeof input !== 'object' ||
                !('query' in input) ||
                typeof input.query !== 'string'
              )
                throw new Error('query must be a string');
              const normalize = (value: string) =>
                value
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .toLowerCase();
              const term = normalize(input.query);
              return products
                .filter((p) => normalize(p.name + ' ' + p.use).includes(term))
                .map((p) => ({
                  id: p.id,
                  name: p.name,
                  brand: p.brand,
                  useLines: p.useLines,
                  category: p.category,
                  presentation: p.size,
                  application: p.use,
                }));
            },
          },
          { signal: lifecycle.signal },
        ),
      ).catch(() => {
        /* Progressive enhancement: catalog remains usable without WebMCP. */
      });
    } catch {
      /* Browser without a compatible registry. */
    }
    return () => lifecycle.abort();
  }, [products]);
  return (
    <div ref={root} className={'site' + (simple ? ' simple-view' : '')}>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <SiteHeader
        quoteCount={quote.length}
        onQuote={() => setQuoteOpen(true)}
        menu={menu}
        onMenuChange={setMenu}
        activeSection={activeSection}
      />
      <main id="contenido">
        {simple ? (
          <section className="simple-intro" id="inicio">
            <h1>
              Adhesivos y selladores <PegaloName />
            </h1>
            <p>
              Empresa argentina dedicada a la importación y comercialización
              mayorista de adhesivos y selladores desde 1998.
            </p>
            <nav
              className="simple-links"
              id="productos"
              aria-label="Accesos directos"
            >
              <SectionLink href="/productos">Consultar productos</SectionLink>
              <SectionLink href="/descargas">Descargas</SectionLink>
              <button onClick={() => setQuoteOpen(true)}>
                Consulta mayorista
              </button>
            </nav>
          </section>
        ) : (
          <StoryJourney
            onProduct={(id) => {
              const product = products.find((p) => p.id === id);
              if (product) router.push(productPath(product));
            }}
            onContact={() => setQuoteOpen(true)}
            onBrowse={browse}
          />
        )}
        <CatalogSection
          catalogUnavailable={catalogUnavailable}
          brand={brand}
          setBrand={setBrand}
          useLine={useLine}
          setUseLine={setUseLine}
          category={category}
          setCategory={setCategory}
          query={query}
          setQuery={setQuery}
          visible={visible}
          catalogProducts={catalogProducts}
          shownProducts={shownProducts}
          visibleCount={visibleCount}
          setVisibleCount={setVisibleCount}
          onQuoteOpen={() => setQuoteOpen(true)}
        />
        <BusinessStack>
          <Downloads />
          <CompanySection />
          <BusinessSections distributors={distributors} />
        </BusinessStack>
      </main>
      <SiteFooter />
      <BackToTop raised={false} hidden={menu || quoteOpen} />
      <FaqChat hidden={menu || quoteOpen} />
      <QuoteDialog
        open={quoteOpen}
        onOpenChange={setQuoteOpen}
        products={products}
        quote={quote}
        setQuote={setQuote}
      />
    </div>
  );
}
