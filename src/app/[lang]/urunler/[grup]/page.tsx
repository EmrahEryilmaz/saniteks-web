import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryHref, groupCategories, groupHref, productGroups as baseGroups, skuHref } from "@/data/products";
import { privateLabelPath } from "@/data/privateLabel";
import { intlLocales, localizePath } from "@/i18n/config";
import { getAllSkus, getCategories, getGroup, getLocale, getProductGroups } from "@/i18n/data";
import { pageMetadata } from "@/i18n/metadata";
import { getT } from "@/i18n/server";
import { site } from "@/lib/site";
import { HashForward } from "@/components/products/HashForward";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, type Crumb } from "@/components/ui/Breadcrumbs";
import { CategoryCard } from "@/components/ui/CategoryCard";
import { CtaSection } from "@/components/ui/CtaSection";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Props = { params: Promise<{ grup: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return baseGroups.map((g) => ({ grup: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const group = await getGroup((await params).grup);
  if (!group) return {};
  return pageMetadata({
    title: group.name,
    description: group.intro[0],
    path: groupHref(group),
    image: { url: group.image, alt: group.imageAlt },
  });
}

const cardSizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

/** Product group page (Sanitex Ürünleri, Yarı Mamuller, Hammaddeler): its categories, then the other groups. */
export default async function GroupPage({ params }: Props) {
  const group = await getGroup((await params).grup);
  if (!group) notFound();
  const t = await getT();
  const locale = await getLocale();
  const [categories, groups] = await Promise.all([getCategories(), getProductGroups()]);
  const own = groupCategories(group, categories);
  const otherGroups = groups.filter((g) => g.slug !== group.slug);
  const path = groupHref(group);
  const crumbs: Crumb[] = [{ label: t("Ana Sayfa"), href: "/" }, { label: t("Ürünler"), href: "/urunler" }, { label: group.name }];
  const [lead, ...moreIntro] = group.intro;

  return (
    <>
      <PageHero
        crumbs={crumbs}
        eyebrow={t("ÜRÜN GRUBU")}
        title={group.name}
        lead={lead}
        image={{ src: group.image, alt: group.imageAlt, width: 1200, height: 900, className: "aspect-4/3 h-auto w-full object-cover" }}
        imageWrapperClassName="hidden lg:block"
      >
        {moreIntro.map((p) => (
          <p key={p} className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
            {p}
          </p>
        ))}
      </PageHero>

      <Section labelledBy="group-categories-title" tone="muted">
        <SectionHeading
          id="group-categories-title"
          eyebrow={group.name.toLocaleUpperCase(intlLocales[locale])}
          title={t("Ürün gruplarını inceleyin.")}
        />
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {own.map((c, i) => (
            <CategoryCard
              key={c.slug}
              href={categoryHref(c)}
              name={c.name}
              description={c.shortDescription}
              image={c.image}
              imageAlt={c.imageAlt}
              number={String(i + 1).padStart(2, "0")}
              size="md"
              sizes={cardSizes}
            />
          ))}
        </div>
      </Section>

      <Section labelledBy="other-groups-title">
        <SectionHeading id="other-groups-title" eyebrow={t("ÜRÜNLER")} title={t("Diğer ürün gruplarımız.")} />
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {otherGroups.map((g) => (
            <CategoryCard
              key={g.slug}
              href={groupHref(g)}
              name={g.name}
              description={g.shortDescription}
              image={g.image}
              imageAlt={g.imageAlt}
              number={String(groups.indexOf(g) + 1).padStart(2, "0")}
              size="md"
              sizes={cardSizes}
              ctaLabel={t("Grubu inceleyin")}
            />
          ))}
          <CategoryCard
            href={privateLabelPath}
            name={t("Özel Markalar")}
            description={t("Perakende zincirlerinin kendi markalarıyla temizlik ürünleri üretiyoruz.")}
            image="/images/corporate/group/saniteks.webp"
            imageAlt={t("Üretim hattında ilerleyen bulaşık süngerleri")}
            number={String(groups.length + 1).padStart(2, "0")}
            size="md"
            sizes={cardSizes}
            ctaLabel={t("Özel marka üretimi")}
          />
        </div>
      </Section>

      <CtaSection
        id="group-contact-title"
        eyebrow={t("BİLGİ ALIN")}
        title={t("{category} hakkında konuşalım.", { category: group.name })}
        text={t("Kullanım ihtiyacınızı paylaşın; ürün grubu hakkında birlikte değerlendirme yapalım.")}
        action={{ href: "/iletisim", label: t("İletişime geçin") }}
      />

      <HashForward
        targets={Object.fromEntries((await getAllSkus()).map((s) => [s.slug, localizePath(skuHref(s.category.slug, s.slug), locale)]))}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs, site.url, path, locale)} />
    </>
  );
}
