"use client";

import Image from "next/image";
import { cx, focusStyle } from "@/components/ui/styles";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/Link";
import type { SearchHit } from "@/lib/search";

function PageIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.4}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </svg>
  );
}

/** Result list shared by the /arama page and the header search dialog (entries already localized). */
export function SearchResults({ hits, compact = false, onNavigate }: { hits: SearchHit[]; compact?: boolean; onNavigate?: () => void }) {
  const t = useT();
  const kindLabel = { product: t("Ürün"), category: t("Ürün grubu"), page: t("Sayfa") };
  return (
    <ul className={compact ? "divide-y divide-border" : "grid gap-3"}>
      {hits.map((hit) => (
        <li key={hit.href} className="min-w-0">
          <Link
            href={hit.href}
            onClick={onNavigate}
            className={cx(
              "group flex items-center gap-4 transition-colors motion-reduce:transition-none",
              compact ? "min-h-16 px-1 py-2.5 hover:bg-surface-muted" : "rounded-sm border border-border bg-surface p-3 hover:border-primary",
              focusStyle,
            )}
          >
            <span
              className={cx(
                "relative flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border bg-white text-subtle-foreground",
                compact ? "h-12 w-14" : "h-16 w-20",
              )}
            >
              {hit.image ? (
                <Image
                  src={hit.image}
                  alt=""
                  fill
                  sizes="80px"
                  className={hit.kind === "product" ? "object-contain p-1" : "object-cover"}
                />
              ) : (
                <PageIcon />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold tracking-wide text-subtle-foreground">
                {kindLabel[hit.kind]}
                <span className="font-normal"> · {hit.trail}</span>
              </span>
              <span className="mt-0.5 block font-semibold leading-snug break-words group-hover:text-link">
                {hit.title}
                {hit.code ? <span dir="ltr" className="ms-2 inline-block text-sm font-normal tabular-nums text-link">{hit.code}</span> : null}
              </span>
              {hit.excerpt && !compact ? <span className="mt-1 block text-sm leading-6 text-muted-foreground">{hit.excerpt}</span> : null}
              {hit.excerpt && compact ? <span className="mt-0.5 block truncate text-xs text-muted-foreground">{hit.excerpt}</span> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
