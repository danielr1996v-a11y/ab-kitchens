/**
 * מקור הכניסה לאתר (4.12.26, בקשת אברהם).
 *
 * הפרמטרים (utm_* ו-gclid) קיימים רק בכתובת של העמוד הראשון שבו הגולש
 * נכנס. בלי שמירה הם הולכים לאיבוד ברגע שהוא עובר לעמוד אחר. לכן
 * שומרים אותם ב-sessionStorage (נשמר לאורך הביקור בלבד) ומצרפים לכל
 * פנייה, ולכל לחיצת וואטסאפ בדף.
 *
 * ⚠️ בלי שום פרמטר - לא דורסים את מה שנשמר. גולש שחזר לאתר מהסימניות
 * נשאר משויך למקור שהביא אותו בביקור הזה.
 */
const KEY = "ab-attribution";

/** מדיום ששייך לקניה ממומנת (מודעה). כל השאר נחשב אורגני */
const PAID_MEDIUM = /^(cpc|ppc|paid|paid_social|paid_search|paidsocial|cpm|display)$/i;

type Attribution = {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  gclid?: boolean;
};

/** נקרא מכל עמוד. שומר רק אם בכתובת יש סימון מקור */
export function captureAttribution(search: string) {
  const p = new URLSearchParams(search);
  const a: Attribution = {
    source: p.get("utm_source") || undefined,
    medium: p.get("utm_medium") || undefined,
    campaign: p.get("utm_campaign") || undefined,
    content: p.get("utm_content") || undefined,
    gclid: p.has("gclid") || undefined,
  };
  if (!a.source && !a.medium && !a.campaign && !a.content && !a.gclid) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* מצב פרטי או חסימת אחסון - המקור פשוט לא יישמר, הפנייה נשלחת בכל מקרה */
  }
}

function read(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

/**
 * השדה campaign שנשלח ל-CRM. בלי מקור - "אורגני".
 * הפורמט: מקור / מדיום / קמפיין, למשל "facebook / paid_social / kitchens_jlm".
 * מודעת גוגל בלי utm -> "google-ads".
 */
export function campaignLabel(): string {
  const a = read();
  if (!a) return "אורגני";
  const parts = [a.source, a.medium, a.campaign, a.content].filter(Boolean);
  if (parts.length) return parts.join(" / ");
  if (a.gclid) return "google-ads";
  return "אורגני";
}

/**
 * תווית בסוגריים לסוף הודעת וואטסאפ - רק כשהגולש הגיע ממודעה.
 * "(גוגל)" / "(פייסבוק)", ואם המקור לא מזוהה - "(מודעה)". אורגני - ריק.
 */
export function adLabel(): string {
  const a = read();
  if (!a) return "";
  const paid = a.gclid || (a.medium && PAID_MEDIUM.test(a.medium));
  if (!paid) return "";
  const s = (a.source ?? "").toLowerCase();
  if (a.gclid || /google/.test(s)) return "גוגל";
  if (/facebook|fb|instagram|^ig$|meta/.test(s)) return "פייסבוק";
  return "מודעה";
}
