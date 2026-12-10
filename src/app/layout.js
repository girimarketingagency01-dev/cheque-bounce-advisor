
import { Manrope } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CBAChatWidget from "@/components/CBAChatWidget";
import Script from "next/script";
import LeadPopup from "@/components/LeadPopup";
import IPTracker from "@/components/IPTracker";
import ClarityTracker from "@/components/ClarityTracker";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata = {
  title: "Cheque Bounce Advisor",
  description:
    "Professional assistance for cheque bounce, cheque recovery and cheque misuse matters.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
  <meta name="monetag" content="70217990688199e9aa330821965e7049" />
</head>
      <body className={`${manrope.variable}`}>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3637604095206596"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        {/* Google Ads Tag */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17978580373"
          strategy="afterInteractive"
        />

        <Script id="google-ads-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;

            gtag('js', new Date());
            gtag('config', 'AW-17978580373');

            // Call Conversion
            window.gtag_report_conversion = function(url) {
              var navigated = false;

              var callback = function() {
                if (navigated) return;
                navigated = true;

                if (typeof url !== 'undefined') {
                  window.location.href = url;
                }
              };

              gtag('event', 'conversion', {
                'send_to': 'AW-17978580373/C_nSCKvv_8AdEJW77fxC',
                'event_callback': callback
              });

              setTimeout(callback, 1500);

              return false;
            };

            // WhatsApp Conversion
            window.gtag_report_whatsapp_conversion = function(url) {
              var navigated = false;

              var callback = function() {
                if (navigated) return;
                navigated = true;

                if (typeof url !== 'undefined') {
                  window.location.href = url;
                }
              };

              gtag('event', 'conversion', {
                'send_to': 'AW-17978580373/CmD0CPb_j8EdEJW77fxC',
                'event_callback': callback
              });

              setTimeout(callback, 1500);

              return false;
            };

            // Form Submission Conversion
window.gtag_report_form_conversion = function(conversionLabel) {
  if (typeof window.gtag !== 'function') return;

  window.gtag('event', 'conversion', {
    'send_to': 'AW-17978580373/' + conversionLabel
  });
};

          `}
        </Script>

        {/* Meta Pixel */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');

            fbq('init', '2689700324801328');
            fbq('track', 'PageView');
          `}
        </Script>

        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2689700324801328&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>

        <Header />
        <IPTracker />
        <ClarityTracker />
        <main>{children}</main>

        <Footer />

        <CBAChatWidget />
        <LeadPopup />
      </body>
    </html>
  );
}
