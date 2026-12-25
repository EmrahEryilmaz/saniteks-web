import type { Translate } from "@/i18n/translate";
import { privateLabelPath } from "@/data/privateLabel";

export type PageText = { path: string; title: string; description: string };

/**
 * Title and description of the stand-alone pages, shared by their metadata and the site search (one source, so the
 * search shows what the page says about itself). Pages built from data modules (products, quality, capabilities …)
 * are indexed from those modules instead.
 */
export const pageTexts = {
  products: (t: Translate): PageText => ({
    path: "/urunler",
    title: t("Ürünler"),
    description: t(
      "Saniteks ürünleri: Sanitex bulaşık süngerleri ve temizlik bezleri, lamine ve keçe plakalar, kesilmiş bezler, rulo non-woven temizlik bezi ve ovucu keçe ile özel marka üretimi.",
    ),
  }),
  privateLabel: (t: Translate): PageText => ({
    path: privateLabelPath,
    title: t("Özel Marka Üretimi"),
    description: t(
      "Saniteks; A101, BİM, FİLE, ŞOK, Metro, Gratis, CarrefourSA ve Koçtaş için zincirlerin kendi markalarıyla temizlik süngeri, bez ve ovucu ürünler üretir.",
    ),
  }),
  catalogs: (t: Translate): PageText => ({
    path: "/kataloglar",
    title: t("Kataloglar"),
    description: t("Saniteks ürün kataloglarını yayımlandıklarında görüntüleyin veya PDF olarak indirin."),
  }),
  about: (t: Translate): PageText => ({
    path: "/kurumsal/hakkinda",
    title: t("Hakkında"),
    description: t(
      "Sanifoam grup şirketi Saniteks'i tanıyın: tarihçemiz, grup deneyimimiz ve Hendek tesisimizde temizlik süngerleri, bezleri ve ovucu ürünlerde üretimimiz.",
    ),
  }),
  groupCompanies: (t: Translate): PageText => ({
    path: "/kurumsal/grup-sirketleri",
    title: t("Grup Şirketleri"),
    description: t(
      "Saniteks, Sanifoam çatısı altında faaliyet gösteren grup şirketlerinden biridir: Sanifoam, Saniteks, Sanifoam GmbH, Ultech, Corefix ve Sanicar.",
    ),
  }),
  facilities: (t: Translate): PageText => ({
    path: "/kurumsal/uretim-tesisleri",
    title: t("Üretim Tesisleri"),
    description: t("Saniteks'in İstanbul'daki genel merkezi ve Sakarya Hendek'teki üretim tesisi: adres, iletişim ve üretim bilgileri."),
  }),
  capabilities: (t: Translate): PageText => ({
    path: "/kabiliyetler",
    title: t("Kabiliyetler"),
    description: t(
      "Saniteks üretim kabiliyetleri: non-woven keçe üretimi, non-woven temizlik bezi üretimi, laminasyon, sünger kesim ve şekillendirme, converting ve paketleme.",
    ),
  }),
  sustainability: (t: Translate): PageText => ({
    path: "/surdurulebilirlik",
    title: t("Sürdürülebilirlik"),
    description: t(
      "Saniteks’in sürdürülebilirlik yaklaşımını; kaynak verimliliği, sorumlu üretim, çevresel ve sosyal sorumluluk öncelikleriyle keşfedin.",
    ),
  }),
  careers: (t: Translate): PageText => ({
    path: "/insan-kaynaklari",
    title: t("İnsan Kaynakları"),
    description: t(
      "Saniteks’in çalışma yaklaşımını ve çalışma kültürünü keşfedin. Açık pozisyonlar ve genel başvuru olanakları hakkında bilgi edinin.",
    ),
  }),
  contact: (t: Translate): PageText => ({
    path: "/iletisim",
    title: t("İletişim"),
    description: t(
      "Saniteks iletişim bilgilerine ulaşın. Ürünler, satış ve iş birliği sorularınız için telefon veya e-posta üzerinden bizimle iletişime geçin.",
    ),
  }),
  kvkk: (t: Translate): PageText => ({
    path: "/kvkk-aydinlatma-metni",
    title: t("KVKK Aydınlatma Metni"),
    description: t("Saniteks web sitesi ve iletişim formu kapsamındaki kişisel veri işleme süreçlerine ilişkin bilgilendirme."),
  }),
  search: (t: Translate): PageText => ({
    path: "/arama",
    title: t("Arama"),
    description: t("Saniteks web sitesinde ürün, ürün kodu ve sayfa arayın."),
  }),
} satisfies Record<string, (t: Translate) => PageText>;
