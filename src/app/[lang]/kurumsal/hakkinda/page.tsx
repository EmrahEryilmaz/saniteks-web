import type { Metadata } from "next";
import Image from "next/image";
import { corporateHeroImage, groupFoundedYear, tradeName } from "@/data/corporate";
import { localized } from "@/i18n/data";
import { getLocale, getT } from "@/i18n/server";
import { site } from "@/lib/site";
import { CorporateHero } from "@/components/corporate/CorporateHero";
import { corporateMetadata } from "@/components/corporate/pageMetadata";
import { withElements } from "@/components/corporate/withElements";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, type Crumb } from "@/components/ui/Breadcrumbs";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { cx, headingLgClass } from "@/components/ui/styles";

const PATH = "/kurumsal/hakkinda";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return corporateMetadata({
    title: t("Hakkında"),
    description: t(
      "Sanifoam grup şirketi Saniteks'i tanıyın: tarihçemiz, grup deneyimimiz ve Hendek tesisimizde temizlik süngerleri, bezleri ve ovucu ürünlerde üretimimiz.",
    ),
    path: PATH,
    image: await localized(corporateHeroImage),
  });
}

/** Years of group experience, rounded down to the nearest five ("35+"). */
function experienceLabel() {
  const years = new Date().getFullYear() - groupFoundedYear;
  return `${Math.floor(years / 5) * 5}+`;
}

const strong = "font-semibold text-foreground";

/** Owner decision 2026-12-25: the page keeps only the hero and "Tarihçe & gelişim". */
export default async function AboutPage() {
  const t = await getT();
  const locale = await getLocale();
  const heroImage = await localized(corporateHeroImage);
  const crumbs: Crumb[] = [
    { label: t("Ana Sayfa"), href: "/" },
    { label: t("Kurumsal"), href: PATH },
    { label: t("Hakkında") },
  ];
  const year = groupFoundedYear;

  return (
    <>
      <CorporateHero
        crumbs={crumbs}
        current={PATH}
        title={t("Hayatı kolaylaştıran\nküçük detaylar.")}
        subtitle={t(
          "Sanifoam grubunun {year}'dan bu yana süren deneyimiyle; temizlik süngerleri, bezleri ve ovucu ürünlerde günlük yaşama eşlik eden çözümler üretiyoruz.",
          { year },
        )}
        image={heroImage}
      />

      {/* Tarihçe & gelişim */}
      <Section labelledBy="history-title" containerClassName="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 h-[420px] overflow-hidden rounded-sm border border-border md:h-[500px] lg:order-1">
          <Image
            src="/images/corporate/kece-uretim-hatti.webp"
            alt={t("Yeşil ovucu keçenin silindirler arasından geçtiği üretim hattı, arkada keçe ruloları")}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-overlay/60 via-overlay/10 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 rounded-sm border-s-4 border-primary bg-surface/95 p-5 md:inset-x-8 md:bottom-8 md:p-6">
            <p className="text-4xl font-bold tabular-nums text-link">{experienceLabel()}</p>
            <p className="mt-1 text-lg font-semibold text-foreground">{t("yıllık grup deneyimi")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("Sanifoam grubu, {year}'dan bu yana", { year })}</p>
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <Eyebrow>{t("TARİHÇEMİZ & GELİŞİMİMİZ")}</Eyebrow>
          <h2 id="history-title" className={cx(headingLgClass, "whitespace-pre-line")}>
            {t("Grup deneyimi,\ntemizliğe odaklı uzmanlık.")}
          </h2>
          <div className="mt-6 space-y-5 text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
            <p>
              {t(
                "{tradeName}, {year} yılında İstanbul'da kurulan Sanifoam grubunun şirketlerinden biridir. Sanifoam; otomotiv, beyaz eşya, endüstriyel yalıtım ve temizlik sektörlerindeki müşterileri için sünger, non-woven ve türevi ürünler üretir.",
                { tradeName, year },
              )}
            </p>
            <p>
              {t(
                "Saniteks, kendi adını taşıyan markanın yanı sıra STAR ve Blues markalarıyla bulaşık, banyo ve oto süngerleri üretir; mikrofiber temizlik bezleri, ovucu keçeler ve çelik ovma telleriyle evsel ve endüstriyel kullanıma yönelik geniş bir temizlik ürün gamı sunar.",
              )}
            </p>
            <p>
              {withElements(
                t(
                  "Hendek'teki üretim tesisimizde {products} ile bu ürünlerde kullanılan {materials} üretiyoruz. Ürün ve paket seçeneklerini ihtiyaca göre birlikte değerlendiriyoruz.",
                ),
                {
                  products: (
                    <strong className={strong}>
                      {t("temizlik süngerleri, temizlik bezleri, ovucu materyaller ve özel formlu süngerler")}
                    </strong>
                  ),
                  materials: <strong className={strong}>{t("rulo ve tabaka hammaddeleri")}</strong>,
                },
              )}
            </p>
          </div>
        </div>
      </Section>

      <JsonLd data={breadcrumbJsonLd(crumbs, site.url, PATH, locale)} />
    </>
  );
}
