import { isLocale, locales } from "@/i18n/config";
import { buildSearchIndex } from "@/lib/searchIndex";

// Built once per language at build time; the header search dialog loads it on first use.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response(null, { status: 404 });
  return Response.json(await buildSearchIndex(lang));
}
