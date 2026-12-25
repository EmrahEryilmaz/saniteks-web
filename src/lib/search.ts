/**
 * Site search (shared by the /arama page, the header search dialog and the index route). Pure functions only, so the
 * same ranking runs on the server (results without JavaScript) and in the browser (results while typing).
 */

export type SearchKind = "product" | "category" | "page";

export type SearchEntry = {
  kind: SearchKind;
  /** Unprefixed path, optionally with a #hash (localized by the Link component). */
  href: string;
  title: string;
  /** Where the entry lives, e.g. "Sanitex Ürünleri › Bulaşık Süngerleri". */
  trail: string;
  /** Short text shown under the title. */
  excerpt?: string;
  /** Product code (products only), e.g. "100.0.350-30". */
  code?: string;
  image?: string;
  /** Extra searchable text that is not shown (English name, sizes, longer descriptions …). */
  keywords?: string;
};

export type SearchHit = SearchEntry & { score: number };

/** Lower-case, Turkish-aware, without diacritics: "Bulaşık Süngeri" → "bulasik sungeri"; also folds ä/é/Arabic marks. */
export function foldSearch(value: string): string {
  return value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss")
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)) // Arabic-Indic digits
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0)) // Persian digits
    .replace(/\u066b/g, "."); // Arabic decimal separator
}

/** "non-woven" is also found as "nonwoven". */
const joinHyphens = (value: string) => value.replace(/(\p{L})-(?=\p{L})/gu, "$1");

/** Product codes are found with or without separators: "100.0.350", "1000350", "100 0 350". */
const compactCode = (value: string) => value.replace(/[^0-9a-z]/gi, "").toLowerCase();

/** Query → folded terms (at most 8, so a pasted paragraph cannot make the search slow). */
export function searchTerms(query: string): string[] {
  return foldSearch(query)
    .split(/[\s,;/]+/)
    .map((term) => term.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean)
    .slice(0, 8);
}

type Prepared = { entry: SearchEntry; title: string; code: string; codeCompact: string; trail: string; rest: string; joined: string };

export function prepareIndex(entries: SearchEntry[]): Prepared[] {
  return entries.map((entry) => ({
    entry,
    title: foldSearch(entry.title),
    code: foldSearch(entry.code ?? ""),
    codeCompact: compactCode(entry.code ?? ""),
    trail: foldSearch(entry.trail),
    rest: foldSearch([entry.excerpt, entry.keywords].filter(Boolean).join(" ")),
    joined: joinHyphens(foldSearch([entry.title, entry.trail, entry.excerpt, entry.keywords].filter(Boolean).join(" "))),
  }));
}

const startsWord = (text: string, term: string) => text.startsWith(term) || text.includes(` ${term}`) || text.includes(`-${term}`);

function scoreTerm(p: Prepared, term: string): number {
  const compact = compactCode(term);
  // Without separators only from the start of the code: "1000350" finds 100.0.350-30, but "350" does not find 114.0.003-50.
  if (p.code && (p.code.includes(term) || (compact.length >= 3 && /\d/.test(compact) && p.codeCompact.startsWith(compact)))) {
    return p.code.startsWith(term) || p.codeCompact.startsWith(compact) ? 12 : 9;
  }
  if (p.title.includes(term)) return startsWord(p.title, term) ? 8 : 5;
  if (p.trail.includes(term)) return startsWord(p.trail, term) ? 4 : 3;
  if (p.rest.includes(term)) return startsWord(p.rest, term) ? 2 : 1;
  if (p.joined.includes(term)) return 1;
  return 0;
}

const kindOrder: Record<SearchKind, number> = { category: 0, page: 1, product: 2 };

/** Every entry that matches all terms, best first (title and code matches before text matches). */
export function search(index: Prepared[], query: string): SearchHit[] {
  const terms = searchTerms(query);
  if (!terms.length) return [];
  const phrase = terms.join(" ");
  const hits: SearchHit[] = [];
  for (const p of index) {
    let score = 0;
    for (const term of terms) {
      const s = scoreTerm(p, term);
      if (!s) {
        score = 0;
        break;
      }
      score += s;
    }
    if (!score) continue;
    if (p.title === phrase) score += 10;
    else if (p.title.startsWith(phrase)) score += 5;
    hits.push({ ...p.entry, score });
  }
  return hits.sort((a, b) => b.score - a.score || kindOrder[a.kind] - kindOrder[b.kind] || a.title.localeCompare(b.title, "tr"));
}

/** Longest query accepted from the URL or the input. */
export const MAX_QUERY_LENGTH = 100;
