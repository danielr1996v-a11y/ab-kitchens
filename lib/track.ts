/**
 * אירוע ל-Google Analytics. בלי אנליטיקס באתר (מזהה ריק, חוסם פרסומות,
 * סביבת פיתוח) - לא קורה כלום ולא נזרקת שגיאה: מדידה לעולם לא שוברת טופס.
 */
type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;

export function track(name: string, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}
