import { notFound } from 'next/navigation';
import Page from '../page';
import { pageMetadata } from '../seo';
import { sectionRoutes } from '../site-routes.mjs';

export const dynamicParams = false;

export function generateStaticParams() {
  return sectionRoutes.map(({ path }) => ({ section: path.slice(1) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const route = sectionRoutes.find(({ path }) => path === `/${section}`);
  if (!route) notFound();
  return pageMetadata(
    route.label,
    `${route.label} de Pegalo. Adhesivos y selladores para comercios, distribuidores y profesionales.`,
    route.path === '/inicio' ? '/' : `${route.path}/`,
  );
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sectionRoutes.some(({ path }) => path === `/${section}`)) notFound();
  return <Page />;
}
