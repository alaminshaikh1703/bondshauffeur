import React from "react";
import Script from "next/script";

export interface TrackingConfig {
  gtmId?: string | null;
  gtmEnabled?: boolean;
  ga4Id?: string | null;
  ga4Enabled?: boolean;
  metaPixelId?: string | null;
  metaPixelEnabled?: boolean;
  clarityId?: string | null;
  clarityEnabled?: boolean;
}

export function TrackingScripts({ config }: { config: TrackingConfig | null }) {
  if (!config) return null;

  const gtmId = config.gtmEnabled && config.gtmId ? config.gtmId.trim() : null;
  const ga4Id = config.ga4Enabled && config.ga4Id ? config.ga4Id.trim() : null;
  const pixelId = config.metaPixelEnabled && config.metaPixelId ? config.metaPixelId.trim() : null;
  const clarityId = config.clarityEnabled && config.clarityId ? config.clarityId.trim() : null;

  return (
    <>
      {gtmId && (
        <>
          <Script id="bond-gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        </>
      )}

      {ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="bond-ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${ga4Id}');`}
          </Script>
        </>
      )}

      {pixelId && (
        <Script id="bond-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${pixelId}');
          fbq('track', 'PageView');`}
        </Script>
      )}

      {clarityId && (
        <Script id="bond-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "${clarityId}");`}
        </Script>
      )}
    </>
  );
}
