import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { homeHero } from "@/components/home/homeHeroContent";
import { localized } from "@/i18n/data";
import { pageMetadata } from "@/i18n/metadata";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const title = t("Saniteks | Temizlik Ürünleri ve Çözümleri");
  const base = await pageMetadata({
    title,
    description: t(
      "Saniteks temizlik bezleri, süngerleri ve malzeme seçeneklerini keşfedin. Ürünler ve iş birliği için bizimle iletişime geçin.",
    ),
    path: "/",
  });
  // The home title already names the site, so it is used as is (no " | Saniteks" template).
  return { ...base, title: { absolute: title }, openGraph: { ...base.openGraph, title }, twitter: { ...base.twitter, title } };
}

/** Home page (owner decision 2026-12-25): a single static hero; the footer follows it. */
export default async function HomePage() {
  return <HomeHero hero={await localized(homeHero)} />;
}
