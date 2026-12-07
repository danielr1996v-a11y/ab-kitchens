"use client";

import { useEffect } from "react";
import { adLabel, captureAttribution } from "@/lib/attribution";

/**
 * שני דברים בלי תצוגה:
 * 1. שומר את מקור הכניסה מהכתובת (utm / gclid) בכל עמוד שנפתח עם סימון.
 * 2. בלחיצה על וואטסאפ של גולש שהגיע ממודעה - מוסיף "(גוגל)" / "(פייסבוק)"
 *    בסוף ההודעה שמתמלאת. כך אברהם רואה מאיפה הגיעה כל פנייה.
 *
 * ⚠️ רכיב נפרד מ-TrackClicks: TrackClicks רץ רק ב-production (מדידה),
 * ואילו המקור חייב להישמר גם בתצוגה מקדימה.
 */
export default function AttributionBridge() {
  useEffect(() => {
    captureAttribution(window.location.search);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const label = adLabel();
      if (!label) return;
      /* הבסיס נשמר בפעם הראשונה, כדי שלחיצה שנייה לא תוסיף את התווית שוב */
      const base = (a.dataset.waBase ??= a.href);
      let url: URL;
      try {
        url = new URL(base);
      } catch {
        return;
      }
      if (!/(^|\.)wa\.me$|(^|\.)whatsapp\.com$/.test(url.hostname)) return;
      const text = url.searchParams.get("text");
      /* קישור וואטסאפ בלי הודעה מוכנה - אין מה להשלים */
      if (text === null) return;
      /* ידנית ולא searchParams.set: הוא כותב רווחים כ-"+", ו-wa.me לא תמיד מפענח אותם */
      a.href = `${url.origin}${url.pathname}?text=${encodeURIComponent(`${text} (${label})`)}`;
    };

    /* capture - לפני שהדפדפן קורא את הכתובת לניווט */
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
