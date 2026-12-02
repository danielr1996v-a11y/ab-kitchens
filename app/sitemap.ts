import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/site/data";
import { getCustomPages, getPublishedDates } from "@/lib/site/pages";

const BASE = "https://www.ab-kitchens.co.il";

/**
 * מפת אתר. הנתיבים בעברית - זהים לאתר הישן, כדי לא לאבד דירוג.
 * העדיפויות נגזרות מהערך העסקי והאורגני של כל עמוד.
 */
const routes: Array<{
  path: string;
  priority: number;
  freq: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1.0, freq: "weekly" },
  { path: "/גלריה/קלאסי", priority: 0.8, freq: "monthly" },
  { path: "/גלריה/מודרני", priority: 0.8, freq: "monthly" },
  { path: "/גלריה/כפרי", priority: 0.8, freq: "monthly" },
  { path: "/שיש-למטבח", priority: 0.8, freq: "monthly" },
  { path: "/contact", priority: 0.8, freq: "monthly" },
  /* ⚠️ /מטבחים---כל-מה-שרצית-לדעת ירד מכאן במכוון: אין לו מאמר
     בחומרים של הלקוח, והוא היה עמוד ריק שיושב באינדקס. */
  { path: "/מאמרים-וטיפים", priority: 0.7, freq: "monthly" },
  { path: "/אודותינו", priority: 0.6, freq: "monthly" },
  { path: "/המלצות", priority: 0.6, freq: "monthly" },
  { path: "/סרטונים", priority: 0.6, freq: "weekly" },
  { path: "/תקנון-ומדיניות-פרטיות", priority: 0.2, freq: "yearly" },
  { path: "/מדיניות-פרטיות", priority: 0.2, freq: "yearly" },
  { path: "/הצהרת-נגישות", priority: 0.2, freq: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /* ⚠️ 2.12: עד עכשיו כל הכתובות קיבלו את רגע הבנייה כ"עודכן לאחרונה".
     תאריך שמתחלף בכל העלאה בכל העמודים הוא תאריך שגוגל מפסיק להאמין לו.
     עכשיו: התאריך האמיתי מהמסד, ועמוד בלי תאריך יוצא בלי השדה */
  const dates = await getPublishedDates();
  /* שלב 5א: המאמרים מהמערכת - מאמר חדש נכנס למפה לבד, ומאמר
     שמוסתר מגוגל (noindex) לא נכנס */
  const articles = (await getArticles())
    .filter((a) => !a.seo?.noindex)
    .map((a) => ({ path: a.path, priority: 0.7, freq: "monthly" as const }));
  /* עמודים שנוצרו במערכת (שלב 6ג) - מפורסמים ולא מוסתרים מגוגל */
  const pages = (await getCustomPages()).filter((p) => !p.noindex).map((p) => ({ path: p.path, priority: 0.6, freq: "monthly" as const }));
  return [...routes, ...articles, ...pages].map((r) => ({
    url: `${BASE}${r.path}`,
    ...(dates[r.path] && { lastModified: dates[r.path] }),
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
