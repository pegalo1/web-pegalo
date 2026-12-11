'use client';
import { FileText } from 'lucide-react';

// The catalog PDF is not published yet. Set to true to show its card again.
const showCatalog = false;

export default function Downloads() {
  return (
    <section className="downloads-section" id="descargas">
      <div>
        <p className="eyebrow">          RECURSOS PARA TU NEGOCIO</p>
        <h2>
          Información para tu negocio.
        </h2>
        <p>
          Descargá nuestros catálogos y materiales comerciales.
        </p>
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
        <article>
          <FileText size={30} aria-hidden="true" />
          <h3>Folleto</h3>
          <p>Descargá el folleto institucional y comercial de Pegalo.</p>
          <a href="/documentos/folleto-pegalo-comprimido.pdf" target="_blank" rel="noreferrer">
            Ver folleto PDF
          </a>
        </article>
      </div>
    </section>
  );
}
