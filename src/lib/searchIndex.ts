import { capabilities as baseCapabilities } from "@/data/capabilities";
import { openPositions as basePositions } from "@/data/careers";
import { groupCompanies as baseCompanies, locations as baseLocations } from "@/data/corporate";
import { categories as baseCategories, categoryHref, groupCategories, groupHref, productGroups as baseGroups, skuHref } from "@/data/products";
import { qualityHref, qualityPages as baseQualityPages } from "@/data/quality";
import { kvkkNotice } from "@/components/legal/kvkk";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { localizeDeep, makeTranslate } from "@/i18n/translate";
import { pageTexts } from "./pageTexts";
import type { SearchEntry } from "./search";

const shorten = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`);

/**
 * Everything the site search can find, in one language: product groups and categories, every listed product (hidden
 * products are already filtered out in products.ts), the stand-alone pages (pageTexts) and the sections of the pages
 * built from data (capabilities, quality policies, sites, group companies, open positions).
 * The locale is passed in (not read from the route), so the static index route (/api/arama/<lang>) can use it too.
 */
export async function buildSearchIndex(locale: Locale): Promise<SearchEntry[]> {
  const t = makeTranslate(await getDictionary(locale));
  const L = <T,>(value: T) => localizeDeep(value, t);
  const [groups, categories, capabilities, qualityPages, locations, companies, positions] = [
    L(baseGroups),
    L(baseCategories),
    L(baseCapabilities),
    L(baseQualityPages),
    L(baseLocations),
    L(baseCompanies),
    L(basePositions),
  ];
  const productsLabel = t("Ürünler");
  const entries: SearchEntry[] = [];

  for (const group of groups) {
    const own = groupCategories(group, categories);
    entries.push({
      kind: "category",
      href: groupHref(group),
      title: group.name,
      trail: productsLabel,
      excerpt: group.shortDescription,
      image: group.image,
      keywords: [...group.intro, ...own.map((c) => c.name)].join(" "),
    });
    for (const category of own) {
      entries.push({
        kind: "category",
        href: categoryHref(category),
        title: category.name,
        trail: `${productsLabel} › ${group.name}`,
        excerpt: category.shortDescription,
        image: category.image,
        keywords: [...category.intro, ...category.products.map((p) => p.name)].join(" "),
      });
      for (const product of category.products) {
        for (const sku of product.skus) {
          entries.push({
            kind: "product",
            href: skuHref(category.slug, sku.slug),
            title: sku.name,
            code: sku.code,
            trail: `${group.name} › ${category.name}`,
            excerpt: [product.name, sku.productSize].filter(Boolean).join(" · "),
            image: sku.image,
            keywords: [sku.nameEn, sku.line, product.shortDescription, ...product.highlights, ...(sku.extra ?? []).map((r) => r.value)]
              .filter(Boolean)
              .join(" "),
          });
        }
      }
    }
  }

  const page = (text: { path: string; title: string; description: string }, keywords?: string): SearchEntry => ({
    kind: "page",
    href: text.path,
    title: text.title,
    trail: t("Sayfa"),
    excerpt: shorten(text.description),
    keywords,
  });

  entries.push(
    page(pageTexts.products(t)),
    page(pageTexts.privateLabel(t), [t("Özel Markalar"), t("Özel marka")].join(" ")),
    page(pageTexts.catalogs(t)),
    page(pageTexts.about(t)),
    page(pageTexts.groupCompanies(t), companies.map((c) => `${c.name} ${c.description}`).join(" ")),
    page(pageTexts.facilities(t), locations.map((l) => `${l.name} ${l.city} ${l.district} ${l.address}`).join(" ")),
    page(pageTexts.capabilities(t)),
    page(pageTexts.sustainability(t)),
    page(pageTexts.careers(t)),
    page(pageTexts.contact(t)),
  );
  // The KVKK notice is an unapproved draft (noindex) until the legal team approves it.
  if (!kvkkNotice.draft) entries.push(page(pageTexts.kvkk(t)));

  const capabilitiesTitle = t("Kabiliyetler");
  for (const item of capabilities) {
    entries.push({
      kind: "page",
      href: `${pageTexts.capabilities(t).path}#${item.id}`,
      title: item.title,
      trail: capabilitiesTitle,
      excerpt: shorten(item.paragraphs[0] ?? ""),
      keywords: [...item.paragraphs.slice(1), ...item.facts].join(" "),
    });
  }

  for (const quality of qualityPages) {
    entries.push({
      kind: "page",
      href: qualityHref(quality.slug),
      title: quality.title,
      trail: t("Kalite"),
      excerpt: shorten(quality.description),
      keywords: quality.subtitle,
    });
    if (quality.blocks.length < 2) continue;
    for (const block of quality.blocks) {
      entries.push({
        kind: "page",
        href: `${qualityHref(quality.slug)}#${block.id}`,
        title: block.navLabel ?? block.heading,
        trail: `${t("Kalite")} › ${quality.title}`,
        excerpt: shorten(block.heading),
        keywords: [...block.paragraphs, ...block.principles].join(" "),
      });
    }
  }

  const facilities = pageTexts.facilities(t);
  for (const location of locations) {
    entries.push({
      kind: "page",
      href: `${facilities.path}#${location.id}-title`,
      title: location.name,
      trail: facilities.title,
      excerpt: location.address,
      keywords: [location.city, location.district, location.role, location.products, location.production].filter(Boolean).join(" "),
    });
  }

  const careers = pageTexts.careers(t);
  for (const position of positions) {
    entries.push({
      kind: "page",
      href: `${careers.path}#pozisyon-${position.id}`,
      title: position.title,
      trail: `${careers.title} › ${t("Açık Pozisyonlar")}`,
      excerpt: shorten(position.summary),
      keywords: [position.department, position.location.label, ...(position.requirements ?? [])].join(" "),
    });
  }

  return entries;
}
