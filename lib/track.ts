/**
 * אירוע ל-Google Analytics. בלי אנליטיקס באתר (מזהה ריק, חוסם פרסומות,
 * סביבת פיתוח) - לא קורה כלום ולא נזרקת שגיאה: מדידה לעולם לא שוברת טופס.
 */
type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;

export function track(name: string, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}

type Fbq = (command: "track", event: string) => void;

/**
 * אירוע ל-Meta Pixel (3.12.26): Lead בשליחת טופס, Contact בלחיצה על טלפון
 * או וואטסאפ. בלי פיקסל באתר (מזהה ריק) - לא קורה כלום.
 */
export function trackPixel(event: "Lead" | "Contact") {
  if (typeof window === "undefined") return;
  (window as unknown as { fbq?: Fbq }).fbq?.("track", event);
}
