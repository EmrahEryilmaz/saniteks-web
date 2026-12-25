import { useEffect, useState } from "react";

/** The value once it has stopped changing for `delay` ms (so a live region is not re-announced on every keystroke). */
export function useSettled<T>(value: T, delay = 500): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return settled;
}
