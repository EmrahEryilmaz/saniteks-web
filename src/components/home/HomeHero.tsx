import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import type { HomeHeroContent } from "./homeHeroContent";
import { Reveal } from "./Reveal";

type HomeHeroProps = {
  /** Already localized by the server page (i18n/data › localized). */
  hero: HomeHeroContent;
};

/**
 * Static home hero: one full-height photo with the dark text panel. The header is transparent on the home page
 * and overlays it; layout.tsx drops the main padding when #home-hero is present.
 */
export function HomeHero({ hero }: HomeHeroProps) {
  return (
    <section
      id="home-hero"
      aria-labelledby="home-hero-title"
      className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-foreground pt-40 pb-20 text-primary-foreground md:pt-44 lg:min-h-svh lg:pb-24"
    >
      <Reveal observe={false} kind="image" className="absolute inset-0">
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          sizes="100vw"
          preload
          // Mirrored on right-to-left pages so the people stay clear of the text panel, which moves to the right.
          className={`object-cover rtl:-scale-x-100 ${hero.image.position}`}
        />
      </Reveal>
      <div aria-hidden="true" className="absolute inset-0 bg-overlay/30" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-foreground/45" />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 start-0 w-full border-e border-primary-foreground/15 bg-foreground/50 lg:w-[54%]"
      />
      <Container className="relative">
        <Reveal observe={false} className="max-w-xl">
          <p className="mb-5 flex items-center gap-4 text-[10px] font-semibold tracking-[0.2em] before:h-px before:w-10 before:bg-primary md:text-xs">
            {hero.eyebrow}
          </p>
          <h1
            id="home-hero-title"
            className="max-w-[18ch] whitespace-pre-line text-4xl font-semibold leading-[1.12] tracking-[-0.025em] md:text-5xl lg:text-6xl"
          >
            {hero.title}
          </h1>
          <div className="mt-6 max-w-md">
            <p className="max-w-sm text-base leading-7 text-primary-foreground/90">{hero.description}</p>
            <ButtonLink href={hero.action.href} className="mt-6 focus-visible:outline-primary-foreground">
              {hero.action.label}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
