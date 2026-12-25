"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Old "#<sku>" links (e.g. /urunler/hammadde#rulo-kece, now redirected to a group page) → the product's own page.
 * Renders nothing; does nothing when the hash matches an element on the page or no product.
 */
export function HashForward({ targets }: { targets: Record<string, string> }) {
  const router = useRouter();
  useEffect(() => {
    let id: string;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // malformed %-sequence in the hash
    }
    if (id && !document.getElementById(id) && targets[id]) router.replace(targets[id]);
  }, [targets, router]);
  return null;
}
