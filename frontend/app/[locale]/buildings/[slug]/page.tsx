import { DEFAULT_LOCALE, isLocale } from "@evinvest/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  BUILDING_SLUGS,
  resolveImageSrc,
  type BuildingSlug,
} from "@/entities/building";
import { getBuildings } from "@/entities/building/server";
import { translate } from "@/shared/config/i18n";
import { ldAbs } from "@/shared/seo/json-ld";
import { PageGraph } from "@/shared/seo/page-graph";
import { pageMetadata } from "@/shared/seo/page-metadata";
import { BuildingView } from "@/views/building";

export const revalidate = 3600;

export const generateStaticParams = () =>
  BUILDING_SLUGS.map(slug => ({ slug }));

type Props = { params: Promise<{ locale: string; slug: string }> };

const isSlug = (slug: string): slug is BuildingSlug =>
  (BUILDING_SLUGS as readonly string[]).includes(slug);

async function resolve({ params }: Props) {
  const { locale, slug } = await params;
  if (!isSlug(slug)) notFound();
  const buildings = await getBuildings();
  const building = buildings.find(b => b.slug === slug);
  if (!building) notFound();
  const resolved = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const t = translate(resolved);
  return {
    slug,
    building,
    buildings,
    locale: resolved,
    path: `/buildings/${slug}`,
    title: building.name,
    description: t(
      "meta.building.description",
      "{name} in Quy Nhơn: pictures and facts about a building in the EV Estate pipeline.",
      { name: building.name }
    ),
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description, path, locale } = await resolve(props);
  return pageMetadata({ title, description, path, locale });
}

export default async function Page(props: Props) {
  const { slug, building, buildings, locale, path, title, description } =
    await resolve(props);
  const cover = building.images.find(image => image.cover);
  return (
    <>
      <PageGraph
        path={path}
        name={title}
        description={description}
        trail={[{ name: title, path }]}
        nodes={[
          {
            "@type": "Place",
            "@id": `${ldAbs(path)}#building`,
            name: building.name,
            address: {
              "@type": "PostalAddress",
              streetAddress: building.address,
              addressCountry: "VN",
            },
            ...(cover ? { image: ldAbs(resolveImageSrc(cover.src)) } : {}),
          },
        ]}
      />
      <BuildingView slug={slug} buildings={buildings} locale={locale} />
    </>
  );
}
