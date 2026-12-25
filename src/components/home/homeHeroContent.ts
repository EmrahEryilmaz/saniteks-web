/**
 * Home hero (owner decision 2026-12-25: the slider was removed; only its first slide stays, as a static hero).
 * The catalogue lifestyle photo sits on the right of a wide canvas so the people stay clear of the dark text panel;
 * on narrow screens the image is anchored right to keep them in frame.
 */
export type HomeHeroContent = {
  eyebrow: string;
  /** "\n" marks the intended line break (rendered with whitespace-pre-line). */
  title: string;
  description: string;
  /** position = object-position classes. */
  image: { src: string; alt: string; position: string };
  action: { href: string; label: string };
};

export const homeHero: HomeHeroContent = {
  eyebrow: "TEMİZLİĞE ÖZEN KATIYORUZ",
  title: "Her gün için\ndoğru bir dokunuş.",
  description: "Yaşamın içinden gelen ihtiyaçlara, özenle düşünülen temizlik çözümleri.",
  image: {
    src: "/images/home/hero-anne-kiz.webp",
    alt: "Mutfakta bulaşık yıkarken kızının burnuna süngerle dokunan anne",
    position: "object-[88%_center] lg:object-center",
  },
  action: { href: "/urunler", label: "Ürünlerimizi keşfedin" },
};
