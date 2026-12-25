"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { cx, focusStyle } from "@/components/ui/styles";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/Link";
import { MAX_QUERY_LENGTH, prepareIndex, search, type SearchEntry } from "@/lib/search";
import { SearchResults } from "./SearchResults";
import { useSettled } from "./useSettled";

/**
 * Search form and results of the /arama page. Rendered on the server with the query from the URL, so a plain form
 * submission works without JavaScript; with JavaScript the results follow the input and the URL is kept in step.
 */
export function SiteSearch({ entries, initialQuery, action }: { entries: SearchEntry[]; initialQuery: string; action: string }) {
  const t = useT();
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const deferred = useDeferredValue(query);
  const index = useMemo(() => prepareIndex(entries), [entries]);
  const hits = useMemo(() => search(index, deferred), [index, deferred]);
  const inputId = useId();

  // The query that ?q= holds: the one this page was rendered with, or the last one written to the URL below.
  const urlQuery = useRef(initialQuery);

  // Rendered again with a query this component did not write (a header search, Back/Forward): follow it.
  useEffect(() => {
    if (initialQuery !== urlQuery.current) {
      urlQuery.current = initialQuery;
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  // Keep ?q= in step with the input (without a history entry per keystroke), so the result can be shared and is still
  // there after opening a result and going back. Through the router, so that its history entry has the query too.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === urlQuery.current) return;
    const id = window.setTimeout(() => {
      urlQuery.current = trimmed;
      const url = new URL(window.location.href);
      if (trimmed) url.searchParams.set("q", trimmed);
      else url.searchParams.delete("q");
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }, 400);
    return () => window.clearTimeout(id);
  }, [query, router]);

  const trimmed = deferred.trim();
  const status = useSettled(
    trimmed
      ? t("“{query}” için {count} sonuç bulundu.", {
          query: trimmed,
          count: hits.length,
        })
      : t("Aramak istediğiniz kelimeyi yazın."),
  );
  return (
    <div>
      <form
        role="search"
        action={action}
        method="get"
        onSubmit={(e) => {
          // Results already follow the input; just close the on-screen keyboard.
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
        }}
        className="max-w-3xl"
      >
        <label htmlFor={inputId} className="mb-2 block text-sm font-semibold">
          {t("Aranacak kelime veya ürün kodu")}
        </label>
        <div className="flex gap-2">
          <input
            id={inputId}
            name="q"
            type="search"
            value={query}
            maxLength={MAX_QUERY_LENGTH}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Örn. oluklu sünger, 100.0.350 veya kalite")}
            autoComplete="off"
            enterKeyHint="search"
            autoFocus={!initialQuery}
            className={cx(
              "min-h-12 w-full min-w-0 rounded-sm border border-border-strong bg-surface px-4 text-base placeholder:text-subtle-foreground",
              focusStyle,
            )}
          />
          <button
            type="submit"
            className={cx(
              "inline-flex min-h-12 shrink-0 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
              focusStyle,
            )}
          >
            {t("Ara")}
          </button>
        </div>
      </form>

      <p role="status" aria-live="polite" className="mt-6 text-sm text-muted-foreground tabular-nums">
        {status}
      </p>

      {trimmed && hits.length ? (
        <div className="mt-4">
          <SearchResults hits={hits} />
        </div>
      ) : null}

      {trimmed && !hits.length ? (
        <div className="mt-4 rounded-sm border border-border bg-surface p-6">
          <p className="font-semibold">{t("Aramanızla eşleşen bir sonuç bulunamadı.")}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("Farklı bir kelime veya ürün kodu deneyin, tüm ürünlere göz atın ya da")}{" "}
            <Link className={cx("text-link underline underline-offset-4", focusStyle)} href="/iletisim">
              {t("bize sorun")}
            </Link>
            .
          </p>
          <p className="mt-2">
            <Link
              className={cx("inline-flex min-h-11 items-center text-sm font-semibold text-link underline underline-offset-4", focusStyle)}
              href="/urunler"
            >
              {t("Tüm ürünler")}
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  );
}
