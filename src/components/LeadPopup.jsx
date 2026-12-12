
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import "./LeadPopup.css";

export default function LeadPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const pathname = usePathname();
  const popupTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isOpenRef = useRef(false);
  const hasTriggeredActivityRef = useRef(false);

  useEffect(() => {
    if (sessionStorage.getItem("cbaPopupSubmitted")) return;

    const openPopup = () => {
      if (
        isOpenRef.current ||
        sessionStorage.getItem("cbaPopupSubmitted")
      ) return;

      isOpenRef.current = true;
      setIsOpen(true);
      setShowClose(false);

      sessionStorage.setItem("cbaPopupShown", "true");

      closeTimerRef.current = setTimeout(() => {
        setShowClose(true);
      }, 1000);
    };

    const scheduleRandomPopup = () => {
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current);
      }

      const randomDelay =
        Math.floor(Math.random() * (5 * 60 * 1000 - 2 * 60 * 1000 + 1)) +
        2 * 60 * 1000;

      popupTimerRef.current = setTimeout(() => {
        openPopup();
      }, randomDelay);
    };

    // First popup after 2 seconds
    if (!sessionStorage.getItem("cbaPopupShown")) {
      popupTimerRef.current = setTimeout(openPopup, 2000);
    } else {
      scheduleRandomPopup();
    }

    return () => {
      clearTimeout(popupTimerRef.current);
      clearTimeout(closeTimerRef.current);
    };
  }, [pathname]);

  const closePopup = () => {
    setIsOpen(false);
    setShowClose(false);
    isOpenRef.current = false;

    // Schedule the next popup randomly
    sessionStorage.setItem("cbaPopupShown", "true");

    const randomDelay =
      Math.floor(Math.random() * (5 * 60 * 1000 - 2 * 60 * 1000 + 1)) +
      2 * 60 * 1000;

    clearTimeout(popupTimerRef.current);

    popupTimerRef.current = setTimeout(() => {
      if (!sessionStorage.getItem("cbaPopupSubmitted")) {
        setIsOpen(true);
        isOpenRef.current = true;

        setShowClose(false);

        closeTimerRef.current = setTimeout(() => {
          setShowClose(true);
        }, 1000);
      }
    }, randomDelay);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanPhone = phone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/leadify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Website Popup",
          phone: cleanPhone,
          source: "Website Popup",
          form_name: "Global Lead Popup",
          page_url: window.location.href,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Submission failed. Please try again.");
      }

      setSuccess(true);
      sessionStorage.setItem("cbaPopupSubmitted", "true");

      clearTimeout(popupTimerRef.current);

      if (typeof window.gtag_report_form_conversion === "function") {
        window.gtag_report_form_conversion("IcrPCOm3gMMdEJW77fxC");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cba-popup-overlay">
      <div
        className="cba-popup-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cba-popup-title"
      >
        {showClose && (
          <button
            type="button"
            className="cba-popup-close"
            onClick={closePopup}
            aria-label="Close popup"
          >
            ×
          </button>
        )}

        <div className="cba-popup-lawyer">
          <Image
            src="/service-hero-woman.png"
            alt="Cheque Bounce Advisor"
            width={140}
            height={140}
            priority
          />
        </div>

        {success ? (
          <div className="cba-popup-success">
            <div className="cba-popup-success-icon">✓</div>
            <h2>Thank You!</h2>
            <p>
              Your details have been submitted successfully.
              Our team will contact you shortly.
            </p>
            <button onClick={closePopup} className="cba-popup-submit">
              CLOSE
            </button>
          </div>
        ) : (
          <>
            <span className="cba-popup-tag">FREE CALL</span>

            <h2 id="cba-popup-title">
              Get a Free Call from a Lawyer for Your Cheque Bounce Issue
            </h2>

            <p className="cba-popup-description">
              Enter your mobile number and our team will contact you.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="cba-popup-phone">Mobile Number</label>

              <div className="cba-popup-phone">
                <span>+91</span>
                <input
                  id="cba-popup-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Enter 10-digit number"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  maxLength={10}
                  required
                />
              </div>

              {error && <p className="cba-popup-error">{error}</p>}

              <button
                type="submit"
                className="cba-popup-submit"
                disabled={loading}
              >
                {loading ? "SUBMITTING..." : "GET MY FREE CALL"}
              </button>
            </form>

            <p className="cba-popup-privacy">
              Your information will be kept confidential.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
