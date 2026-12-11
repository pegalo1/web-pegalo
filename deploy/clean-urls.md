# URLs limpias

Se conserva el enrutador de Vinext compatible con Next.js App Router. No se usa
BrowserRouter ni se requiere un servidor de aplicación en producción.

`app/site-routes.mjs` define las seis rutas del menú. `app/[section]/page.tsx`
genera su HTML estático. Cada ruta abre la sección correspondiente de la página
existente, sin separar ni rediseñar su contenido. Las fichas conservan sus URLs
`/productos/<slug>`. Los enlaces antiguos con fragmentos de sección se convierten
a la ruta nueva en el navegador; los fragmentos no se envían al servidor.

## Hosting con Dokploy y Nginx

El Dockerfile existente copia `dist/client/` y `deploy/nginx.conf` a la imagen de
Nginx. Al publicar la versión aprobada, reconstruir esa imagen para incluir ambas
cosas. No publicar solo el JavaScript ni solo cambiar las reglas del proxy.

La configuración incluida sirve los archivos y directorios exportados:

```nginx
root /usr/share/nginx/html;
index index.html;
location / {
    try_files $uri $uri/ $uri/index.html =404;
}
```

Se eliminaron las redirecciones de `/productos/`, `/empresa/`,
`/donde-atendemos/` y `/contacto/` hacia fragmentos. Si esas redirecciones también
están configuradas en otro proxy o CDN, retirarlas allí y purgar su caché.
Las redirecciones permanentes antiguas pueden seguir cacheadas en el navegador.

En otro hosting estático, publicar **todo** `dist/client/` y habilitar índices de
directorio (`/productos` → `/productos/index.html`). La barra final es normal:
la exportación usa `trailingSlash: true`. Las rutas desconocidas deben responder
404. No agregar un fallback general a `/index.html`, propio de una SPA.

## Verificación

Ejecutar `npm test`, `npm run lint`, `npx tsc --noEmit` y `npm run build`.
El paso final del build comprueba el HTML de las seis rutas y los recursos
`/_next/` referenciados, y genera `robots.txt` y `sitemap.xml`.
Probar navegación, recarga directa, Atrás/Adelante, una ficha de producto y un
enlace antiguo como `/#catalogo` en el sitio estático antes de publicar.

## Archivos de esta mejora

- `app/site-routes.mjs`: tabla compartida de rutas y secciones.
- `app/[section]/page.tsx`: páginas exportadas y metadatos por ruta.
- `app/home.tsx`: llegada a la sección por URL y compatibilidad con fragmentos antiguos.
- `app/ui/section-link.tsx`: enlaces basados en `next/link`, foco y posición de llegada; evita interferencias del scroll automático durante la navegación.
- `app/ui/site-header.tsx` y `app/ui/site-footer.tsx`: navegación principal, móvil y enlaces de inicio.
- `app/sections/story-journey.tsx`, `app/sections/frequently-asked.tsx`, `app/ui/faq-chat.tsx` y `app/catalog/catalog-section.tsx`: accesos internos al catálogo y a descargas.
- `app/catalog/product-detail.tsx`, `app/productos/[slug]/page.tsx` y `app/route-error.tsx`: retorno al catálogo y enlaces de consulta sin fragmentos.
- `app/sitemap.ts` y `scripts/finalize-static.mjs`: rutas nuevas en el sitemap y comprobación de HTML exportado.
- `deploy/nginx.conf`: eliminación de redirecciones hacia fragmentos y actualización de destinos antiguos.
- `deploy/clean-urls.md`: documentación de implementación, hosting y verificación.

No se modificaron productos, imágenes, textos comerciales ni estilos como parte
de esta mejora. Los cambios locales que ya existían se conservaron.
