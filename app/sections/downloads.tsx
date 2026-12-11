'use client';
import { ArrowUpRight, FileText } from 'lucide-react';

// The catalog PDF is not published yet. Set to true to show its card again.
const showCatalog = false;

export default function Downloads() {
  return (
    <section className="downloads-section" id="descargas">
      <div>
        <p className="eyebrow">RECURSOS PARA TU NEGOCIO</p>
        <h2>Información para tu negocio.</h2>
        <p>Descargá nuestros materiales comerciales.</p>
      </div>
      <div
        className={
          showCatalog ? 'download-cards' : 'download-cards download-cards-single'
        }
      >
        {showCatalog && (
          <article>
            <FileText size={30} aria-hidden="true" />
            <h3>Catálogo</h3>
            <p>vista de productos disponibles en catálogo</p>
            <span className="download-unavailable">Descargar PDF</span>
          </article>
        )}
        <article className="download-feature">
          <span className="download-feature-icon" aria-hidden="true">
            <FileText size={28} />
          </span>
          <div className="download-feature-copy">
            <h3>Folleto</h3>
            <p>
              Conocé nuestra historia, nuestras líneas de productos y sus
              presentaciones en un solo documento.
            </p>
            <span className="download-meta">PDF · 2 páginas · 0,4 MB</span>
          </div>
          <a
            className="download-button"
            href="/documentos/folleto-pegalo-comprimido.pdf"
            target="_blank"
            rel="noreferrer"
            aria-label="Ver folleto (PDF, se abre en una nueva pestaña)"
          >
            Ver folleto
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </article>
      </div>
    </section>
  );
}
