
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TRACKING_API =
  "https://chequebounceadvisor.com/old-web/wp-json/ip-tracker/v1/visit";

const EVENT_API =
  "https://chequebounceadvisor.com/old-web/wp-json/ip-tracker/v1/event";

export default function IPTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    let visitorId = localStorage.getItem("cba_visitor_id");

    if (!visitorId) {
      visitorId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "visitor-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2);

      localStorage.setItem("cba_visitor_id", visitorId);
    }

    const pageUrl = window.location.href;

    // Existing page visit tracking
    fetch(TRACKING_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitor_id: visitorId,
        page_url: pageUrl,
        referrer: document.referrer || "",
      }),
      keepalive: true,
    }).catch((error) => {
      console.error("IP Tracking Error:", error);
    });

    // Common event tracking function
    const sendEvent = (eventType, eventLabel = "", eventData = {}) => {
      fetch(EVENT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_id: visitorId,
          event_type: eventType,
          event_label: eventLabel,
          page_url: pageUrl,
          event_data: eventData,
        }),
        keepalive: true,
      }).catch((error) => {
        console.error("IP Event Tracking Error:", error);
      });
    };

    // 1. Click tracking: only element type, never user-entered text
    const handleClick = (event) => {
      const element = event.target.closest("a, button");

      if (!element) return;

      let targetUrl = "";

      if (element.tagName === "A" && element.href) {
        try {
          const url = new URL(element.href);
          targetUrl = url.origin + url.pathname;
        } catch {
          targetUrl = "";
        }
      }

      sendEvent("click", "Element clicked", {
        element: element.tagName.toLowerCase(),
        target_url: targetUrl,
      });
    };

    document.addEventListener("click", handleClick, true);

    // 2. Scroll depth tracking
    const scrollMilestones = [25, 50, 75, 100];
    const recordedMilestones = new Set();

    const handleScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollable <= 0) return;

      const percent = Math.min(
        100,
        Math.round((window.scrollY / scrollable) * 100)
      );

      scrollMilestones.forEach((milestone) => {
        if (percent >= milestone && !recordedMilestones.has(milestone)) {
          recordedMilestones.add(milestone);

          sendEvent("scroll", "Scroll depth", {
            scroll_percent: String(milestone),
          });
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // 3. Active time on page, excluding hidden-tab time
    let activeSeconds = 0;
    let lastTick = Date.now();
    let pageExitSent = false;

    const updateActiveTime = () => {
      const now = Date.now();

      if (!document.hidden) {
        activeSeconds += Math.floor((now - lastTick) / 1000);
      }

      lastTick = now;

      if (activeSeconds >= 30) {
        sendEvent("time_on_page", "Active time on page", {
          duration_seconds: String(activeSeconds),
        });

        activeSeconds = 0;
      }
    };

    const timeInterval = setInterval(updateActiveTime, 1000);

    const handleVisibility = () => {
      updateActiveTime();

      if (document.hidden) {
        sendPageExit();
      } else {
        lastTick = Date.now();
      }
    };

    // 4. Form start and submit tracking
    const startedForms = new WeakSet();

    const handleFormStart = (event) => {
      const form = event.target.closest("form");

      if (!form || startedForms.has(form)) return;

      startedForms.add(form);

      sendEvent("form_start", "Form interaction started", {
        form_id: form.id ? form.id.slice(0, 100) : "form",
        form_name: "website_form",
      });
    };

    const handleFormSubmit = (event) => {
      const form = event.target;

      if (!form || form.tagName !== "FORM") return;

      sendEvent("form_submit", "Form submitted", {
        form_id: form.id ? form.id.slice(0, 100) : "form",
        form_name: "website_form",
      });
    };

    document.addEventListener("focusin", handleFormStart, true);
    document.addEventListener("submit", handleFormSubmit, true);

    // 5. Page exit tracking
    function sendPageExit() {
      if (pageExitSent) return;

      pageExitSent = true;

      const duration = activeSeconds;

      sendEvent("page_exit", "Page exited", {
        duration_seconds: String(duration),
      });
    }

    const handlePageHide = () => {
      updateActiveTime();
      sendPageExit();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide);

    // Cleanup on route change or component unmount
    return () => {
      updateActiveTime();
      sendPageExit();

      clearInterval(timeInterval);

      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("focusin", handleFormStart, true);
      document.removeEventListener("submit", handleFormSubmit, true);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [pathname]);

  return null;
}
