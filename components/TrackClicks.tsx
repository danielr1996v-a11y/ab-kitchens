"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * לחיצות על טלפון ועל וואטסאפ כאירועים ל-Google Analytics.
 *
 * מאזין אחד על כל המסמך ולא onClick בכל קישור: הקישורים מפוזרים בהדר,
 * בפוטר, בכפתור הצף ובתוכן שאבי עורך במערכת - קישור חדש שהוא יוסיף
 * נספר בלי שינוי בקוד.
 */
export default function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("click_call");
      else if (/wa\.me\/|whatsapp\.com\//.test(href)) track("click_whatsapp");
    };
    /* capture - גם אם רכיב אחר עוצר את האירוע בדרך */
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
