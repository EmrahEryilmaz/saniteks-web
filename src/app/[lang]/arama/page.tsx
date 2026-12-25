import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { SiteSearch } from "@/components/search/SiteSearch";
import { localizePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { getLocale, getT } from "@/i18n/server";
import { pageTexts } from "@/lib/pageTexts";
import { MAX_QUERY_LENGTH } from "@/lib/search";
import { buildSearchIndex } from "@/lib/searchIndex";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

async function readQuery(searchParams: Props["searchParams"]) {
  const q = (await searchParams).q;
  return (Array.isArray(q) ? q[0] : q ?? "").slice(0, MAX_QUERY_LENGTH);
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const metadata = await pageMetadata(pageTexts.search(t));
  // Result pages are not indexed; the pages they lead to are.
  return { ...metadata, robots: { index: false, follow: true } };
}

/** Site search: products (names, codes), product groups and the pages of the site, in the current language. */
export default async function SearchPage({ searchParams }: Props) {
  const t = await getT();
  const locale = await getLocale();
  const [query, entries] = await Promise.all([readQuery(searchParams), buildSearchIndex(locale)]);
  const text = pageTexts.search(t);
  const crumbs: Crumb[] = [{ label: t("Ana Sayfa"), href: "/" }, { label: text.title }];

  return (
    <>
      <PageHero crumbs={crumbs} eyebrow={t("SİTE İÇİ ARAMA")} title={text.title} lead={t("Ürün adı, ürün kodu veya konu yazarak sitede arayın.")} />
      <Section labelledBy="search-results-title">
        <h2 id="search-results-title" className="sr-only">
          {t("Arama sonuçları")}
        </h2>
        <SiteSearch entries={entries} initialQuery={query} action={localizePath(text.path, locale)} />
      </Section>
    </>
  );
}
