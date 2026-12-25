"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { cx, focusStyle } from "@/components/ui/styles";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/Link";
import { MAX_QUERY_LENGTH, prepareIndex, search, type SearchEntry } from "@/lib/search";
import { SearchResults } from "./SearchResults";

/**
 * Search form and results of the /arama page. Rendered on the server with the query from the URL, so a plain form
 * submission works without JavaScript; with JavaScript the results follow the input and the URL is kept in step.
 */
export function SiteSearch({ entries, initialQuery, action }: { entries: SearchEntry[]; initialQuery: string; action: string }) {
  const t = useT();
  const [query, setQuery] = useState(initialQuery);
  const deferred = useDeferredValue(query);
  const index = useMemo(() => prepareIndex(entries), [entries]);
  const hits = useMemo(() => search(index, deferred), [index, deferred]);
  const inputId = useId();
  const statusId = useId();

  // A new search from the header while this page is open renders it again with another query: follow it.
  const lastInitial = useRef(initialQuery);
  useEffect(() => {
    if (initialQuery !== lastInitial.current) {
      lastInitial.current = initialQuery;
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  // Keep ?q= in step with the input so the result can be shared or bookmarked. The native history API updates the
  // address without a server round trip or a history entry per keystroke.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const url = new URL(window.location.href);
      const trimmed = query.trim();
      if ((url.searchParams.get("q") ?? "") === trimmed) return;
      if (trimmed) url.searchParams.set("q", trimmed);
      else url.searchParams.delete("q");
      window.history.replaceState(null, "", url);
    }, 300);
    return () => window.clearTimeout(id);
  }, [query]);

  const trimmed = deferred.trim();
  return (
    <div>
      <form role="search" action={action} method="get" onSubmit={(e) => {
          // Results already follow the input; just close the on-screen keyboard.
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
        }} className="max-w-3xl">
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
            aria-describedby={statusId}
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

      <p id={statusId} role="status" aria-live="polite" className="mt-6 text-sm text-muted-foreground tabular-nums">
        {trimmed ? t("“{query}” için {count} sonuç bulundu.", { query: trimmed, count: hits.length }) : t("Aramak istediğiniz kelimeyi yazın.")}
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
          <p className="mt-4">
            <Link className={cx("text-sm font-semibold text-link underline underline-offset-4", focusStyle)} href="/urunler">
              {t("Tüm ürünler")}
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  );
}
