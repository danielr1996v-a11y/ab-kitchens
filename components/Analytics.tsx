import Script from "next/script";
import { getSettings } from "@/lib/admin/settings";
import TrackClicks from "@/components/TrackClicks";

/**
 * Analytics - פיקסלים וכלי מדידה.
 *
 * ה-Pixel הועבר מהאתר הישן ב-Duda כדי לא לאבד את הקהלים
 * וההמרות שנצברו. strategy="afterInteractive" מבטיח שהוא לא
 * יעכב את הציור הראשוני של הדף.
 */

/* שלב 7: המזהים מההגדרות במערכת. ריק = בלי הכלי הזה בכלל */
export default async function Analytics() {
  const { pixelId, gaId } = await getSettings();
  return (
    <>
      {gaId && <GoogleAnalytics id={gaId} />}
      {pixelId && <FacebookPixel id={pixelId} />}
    </>
  );
}

/**
 * Google Analytics 4 (2.12).
 *
 * ⚠️ רק ב-production: תצוגות מקדימות והמחשב של דניאל היו נספרים
 * כגולשים ומזהמים את הנתונים של אבי.
 * מעבר בין עמודים בלי טעינה מחדש נספר לבד - GA4 עוקב אחרי שינוי
 * הכתובת (Enhanced measurement, דלוק כברירת מחדל בנכס).
 */
function GoogleAnalytics({ id }: { id: string }) {
  if (process.env.VERCEL_ENV !== "production") return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
      <TrackClicks />
    </>
  );
}

function FacebookPixel({ id: FB_PIXEL_ID }: { id: string }) {
  return (
    <>
      <Script id="fb-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window,document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${FB_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>

      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
