
"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const TRACKING_API =
  "https://chequebounceadvisor.com/old-web/wp-json/ip-tracker/v1/visit";

export default function IPTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;

    let visitorId = localStorage.getItem("cba_visitor_id");

    if (!visitorId) {
      visitorId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "visitor-" + Date.now() + "-" + Math.random().toString(36).slice(2);

      localStorage.setItem("cba_visitor_id", visitorId);
    }

    const pageUrl =
      window.location.origin +
      pathname +
      (searchParams.toString() ? "?" + searchParams.toString() : "");

    fetch(TRACKING_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        visitor_id: visitorId,
        page_url: pageUrl,
        referrer: document.referrer || "",
      }),
      keepalive: true,
    }).catch((error) => {
      console.error("IP Tracking Error:", error);
    });
  }, [pathname, searchParams]);

  return null;
}
