import { useEffect } from "react";
import { recordPage } from "@/lib/server-fns";

// Une seule fois par page et par session de navigation.
export function usePageVisit(page) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(`xewle.vu.${page}`)) return;
      sessionStorage.setItem(`xewle.vu.${page}`, "1");
    } catch {
      // Navigation privée stricte : la visite est comptée sans être retenue.
    }
    recordPage({ data: { page, referrer: document.referrer.slice(0, 500) } }).catch(() => {});
  }, [page]);
}
