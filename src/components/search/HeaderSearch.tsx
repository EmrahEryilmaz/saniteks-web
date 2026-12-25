"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { cx, focusStyle } from "@/components/ui/styles";
import { useLocale, useT } from "@/i18n/client";
import { localizePath, type Locale } from "@/i18n/config";
import { Link } from "@/i18n/Link";
import { MAX_QUERY_LENGTH, prepareIndex, search, type SearchEntry } from "@/lib/search";
import { SearchResults } from "./SearchResults";

/** How many results the dialog shows; the rest are on the /arama page. */
const PREVIEW = 6;

/** The index of each language is loaded once per visit, on first use (static JSON built with the site). */
const indexCache = new Map<Locale, Promise<SearchEntry[]>>();
function loadIndex(locale: Locale) {
  let promise = indexCache.get(locale);
  if (!promise) {
    promise = fetch(`/api/arama/${locale}`).then((r) => {
      if (!r.ok) throw new Error(`search index ${r.status}`);
      return r.json() as Promise<SearchEntry[]>;
    });
    promise.catch(() => indexCache.delete(locale));
    indexCache.set(locale, promise);
  }
  return promise;
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Header search: a link to /arama (works without JavaScript) that opens a dialog with results while typing.
 * Enter, or "Tüm sonuçlar", opens the /arama page with the query. Ctrl/⌘ + K opens it from anywhere.
 */
export function HeaderSearch() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const titleId = useId();
  const statusId = useId();
  const searchPath = localizePath("/arama", locale);

  const index = useMemo(() => (entries ? prepareIndex(entries) : null), [entries]);
  const hits = useMemo(() => (index ? search(index, query) : []), [index, query]);
  const trimmed = query.trim();
  const fullHref = trimmed ? `/arama?q=${encodeURIComponent(trimmed)}` : "/arama";

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    inputRef.current?.select();
    setFailed(false);
    loadIndex(locale).then(setEntries, () => setFailed(true));
  };
  const close = () => dialogRef.current?.close();

  // Ctrl/⌘ + K opens the dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Close after navigation.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  const onTrigger = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.: follow the link
    e.preventDefault();
    open();
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    close();
    router.push(localizePath(fullHref, locale));
  };

  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close(); // backdrop
  };

  return (
    <>
      <Link
        ref={triggerRef}
        href="/arama"
        onClick={onTrigger}
        aria-label={t("Sitede ara")}
        aria-haspopup="dialog"
        title={t("Sitede ara")}
        className={cx("flex size-11 items-center justify-center text-inherit hover:text-link", focusStyle)}
      >
        <SearchIcon className="size-6" />
      </Link>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={onDialogClick}
        onClose={() => {
          if (triggerRef.current?.getClientRects().length) triggerRef.current.focus();
        }}
        className="fixed inset-x-0 top-0 m-0 mx-auto mt-0 max-h-dvh w-full max-w-none overflow-y-auto border-0 border-b-4 border-b-primary bg-surface p-0 text-foreground backdrop:bg-overlay/60 md:mt-20 md:max-h-[calc(100dvh-10rem)] md:w-[min(92vw,760px)] md:rounded-sm md:border-b-0 md:border-t-4 md:border-t-primary"
      >
        <div className="p-5 md:p-7">
          <div className="flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-lg font-semibold">
              {t("Sitede ara")}
            </h2>
            <button
              type="button"
              aria-label={t("Aramayı kapat")}
              onClick={close}
              className={cx("flex size-11 items-center justify-center border border-border text-2xl hover:border-primary", focusStyle)}
            >
              ×
            </button>
          </div>
          <form role="search" action={searchPath} method="get" onSubmit={onSubmit} className="mt-4 flex gap-2">
            <label className="sr-only" htmlFor={`${titleId}-q`}>
              {t("Aranacak kelime veya ürün kodu")}
            </label>
            <input
              ref={inputRef}
              id={`${titleId}-q`}
              name="q"
              type="search"
              value={query}
              maxLength={MAX_QUERY_LENGTH}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                // A search field would only clear itself on Escape; close the dialog instead (the text is kept).
                if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
              }}
              placeholder={t("Örn. oluklu sünger, 100.0.350 veya kalite")}
              autoComplete="off"
              enterKeyHint="search"
              aria-describedby={statusId}
              className={cx(
                "min-h-12 w-full min-w-0 rounded-sm border border-border-strong bg-surface px-4 text-base placeholder:text-subtle-foreground",
                focusStyle,
              )}
            />
            <button
              type="submit"
              className={cx(
                "inline-flex min-h-12 shrink-0 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
                focusStyle,
              )}
            >
              <SearchIcon className="size-5" />
              <span className="sr-only sm:not-sr-only">{t("Ara")}</span>
            </button>
          </form>

          <p id={statusId} role="status" aria-live="polite" className="mt-4 text-sm text-muted-foreground tabular-nums">
            {failed
              ? t("Arama şu anda yüklenemedi. Enter tuşuyla arama sayfasını açabilirsiniz.")
              : !trimmed
                ? t("Ürün adı, ürün kodu veya konu yazın.")
                : !entries
                  ? t("Yükleniyor…")
                  : t("“{query}” için {count} sonuç bulundu.", { query: trimmed, count: hits.length })}
          </p>

          {trimmed && hits.length ? (
            <div className="mt-2">
              <SearchResults hits={hits.slice(0, PREVIEW)} compact onNavigate={close} />
              <Link
                href={fullHref}
                onClick={close}
                className={cx("mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-link underline underline-offset-4", focusStyle)}
              >
                {hits.length > PREVIEW ? t("Tüm sonuçları göster ({count})", { count: hits.length }) : t("Arama sayfasında aç")}
              </Link>
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
