import "server-only";

/**
 * שליחת פנייה ל-CRM של אברהם (3.12.26).
 *
 * ⚠️ מהשרת ולא מהדפדפן: המפתח נשאר בסביבה של Vercel ולא נחשף לגולש.
 * ⚠️ כשל כאן לא מפיל את הטופס: הפנייה כבר נשמרה במסך "פניות" ונשלחה
 * במייל. מספיק לרשום שגיאה בלוג ולהמשיך.
 */
const CRM_URL = "https://abkitchens-crm.bk0552775488.workers.dev/intake/lead";

export type CrmLead = {
  name: string;
  phone: string;
  email: string;
  message: string;
  page: string;
  /** מקור הכניסה: "google-ads", "facebook / paid_social / kitchens_jlm", או "אורגני" */
  campaign: string;
};

export async function sendToCrm(lead: CrmLead): Promise<void> {
  const key = process.env.CRM_INTAKE_KEY;
  if (!key) {
    console.error("[crm] CRM_INTAKE_KEY לא מוגדר - הפנייה לא נשלחה ל-CRM");
    return;
  }
  try {
    const res = await fetch(CRM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-intake-key": key },
      body: JSON.stringify({ ...lead, source: "אתר" }),
      /* זמן קצר: הגולש מחכה לתשובה, וה-CRM לא יעכב אותו */
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) console.error("[crm] נדחה", res.status);
  } catch (e) {
    console.error("[crm] השליחה נכשלה", e);
  }
}
