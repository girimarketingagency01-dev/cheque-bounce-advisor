"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import "./LeadPopup.css";

export default function LeadPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("cbaPopupDismissed")) return;

    const openTimer = setTimeout(() => {
      setIsOpen(true);

      const closeTimer = setTimeout(() => {
        setShowClose(true);
      }, 3000);

      // Cleanup the delayed close timer.
      return () => clearTimeout(closeTimer);
    }, 3000);

    return () => clearTimeout(openTimer);
  }, []);

  const closePopup = () => {
    setIsOpen(false);
    sessionStorage.setItem("cbaPopupDismissed", "true");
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
      sessionStorage.setItem("cbaPopupDismissed", "true");

      // Google Ads Popup Form Conversion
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