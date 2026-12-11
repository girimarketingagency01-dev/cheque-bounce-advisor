
"use client";

import { useState } from "react";
import "./LandingLeadForm.css";

export default function LandingLeadForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, "");

    if (!cleanName) {
      setError("Please enter your name.");
      return;
    }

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
          name: cleanName,
          phone: cleanPhone,
          source: "Landing Page",
          form_name: "Landing Page Lead Form",
          page_url: window.location.href,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Submission failed. Please try again.");
      }

      setSuccess(true);

// Meta Pixel - Successful Lead Event
if (typeof window.fbq === "function") {
  window.fbq(
  "track",
  "Lead",
  {},
  { eventID: data.metaEventId }
);
}

// Google Ads Landing Page Form Conversion
if (typeof window.gtag_report_form_conversion === "function") {
  window.gtag_report_form_conversion("58ehCJ-LgMMdEJW77fxC");
}

setName("");
setPhone("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="cba-landing-form-section">
      <div className="cba-landing-form-container">

        {success ? (
          <div className="cba-landing-form-success">
            <div className="cba-form-success-icon">✓</div>
            <h2>Thank You!</h2>
            <p>
              Your details have been submitted successfully.
              Our team will contact you shortly.
            </p>
          </div>
        ) : (
          <>
            <div className="cba-landing-form-heading">
              <span className="cba-form-eyebrow">FREE CONSULTATION</span>
              <h2>
                Get a Free Call from Our <span>Team</span>
              </h2>
              <p>
                Share your details and our experienced associates
                will get in touch with you shortly.
              </p>
            </div>

            <form
              className="cba-landing-form"
              onSubmit={handleSubmit}
            >
              <div className="cba-form-fields">
                <div className="cba-form-field">
                  <label htmlFor="landing-name">Your Name</label>
                  <input
                    id="landing-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="cba-form-field">
                  <label htmlFor="landing-phone">Mobile Number</label>
                  <div className="cba-form-phone">
                    <span>+91</span>
                    <input
                      id="landing-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="Enter 10-digit number"
                      value={phone}
                      onChange={(e) =>
                        setPhone(
                          e.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      maxLength={10}
                      autoComplete="tel-national"
                      required
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="cba-landing-form-error">{error}</p>
              )}

              <button
                type="submit"
                className="cba-landing-form-submit"
                disabled={loading}
              >
                {loading ? "SUBMITTING..." : "GET A FREE CALL"}
                <span>→</span>
              </button>

              <p className="cba-landing-form-privacy">
                Your information will be kept confidential.
              </p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
