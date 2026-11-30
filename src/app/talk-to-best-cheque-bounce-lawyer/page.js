
"use client";

import Image from "next/image";
import "./landing-page.css";
import LandingLeadForm from "@/components/LandingLeadForm";

const PHONE = "9891188400";
const CALL_URL = `tel:${PHONE}`;
const WHATSAPP_URL = "https://wa.me/919891188400?text=Hello+Cheque+Bounce+Advisor,+I+need+assistance+with+a+cheque+bounce+matter.+Please+contact+me+to+discuss+my+case.&utm_source=chatgpt.com";

function trackConversion(event, url) {
  if (typeof window === "undefined") return;

  const trackingFunction =
    event === "call"
      ? window.gtag_report_conversion
      : window.gtag_report_whatsapp_conversion;

  if (typeof trackingFunction === "function") {
    trackingFunction(url);
  } else {
    window.location.href = url;
  }
}

const faqs = [
  {
    question: "What should I do if my cheque gets bounced?",
    answer:
      "Keep the cheque, bank return memo and related transaction records safely. The appropriate next steps depend on the reason for dishonour and the facts of your matter.",
  },
  {
    question: "Can I get assistance with cheque amount recovery?",
    answer:
      "Yes. Cheque Bounce Advisor provides assistance and connects you with experienced associates to understand the available options for cheque amount recovery.",
  },
  {
    question: "What documents may be required?",
    answer:
      "Generally, the cheque copy, bank return memo, transaction details and relevant communication can help in understanding your matter.",
  },
  {
    question: "Can I discuss my case over WhatsApp?",
    answer:
      "Yes. You can contact our team through WhatsApp to share your query and understand the next steps.",
  },
];

export default function TalkToBestChequeBounceLawyer() {
  return (
    <div className="cba-landing">

      {/* HERO */}
      <section className="cba-lp-hero">
        <div className="cba-lp-hero-content">

          <div className="cba-lp-label">
            <span />
            CHEQUE BOUNCE ASSISTANCE
          </div>

          <h1>
            Cheque Bounced?
            <br />
            <span>Don&apos;t Panic.</span>
          </h1>

          <p className="cba-lp-intro">
            Facing a cheque bounce or payment recovery issue?
            Get professional assistance to understand your options
            and take the next step with confidence.
          </p>

          <div className="cba-lp-actions">
            <a
              href={CALL_URL}
              className="cba-lp-call"
              onClick={(e) => {
                e.preventDefault();
                trackConversion("call", CALL_URL);
              }}
            >
              <span className="cba-lp-call-icon">☎</span>
              Call Now
            </a>

            <a
              href={WHATSAPP_URL}
              className="cba-lp-whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                trackConversion("whatsapp", WHATSAPP_URL);
              }}
            >
              <span className="cba-lp-whatsapp-icon">◉</span>
              WhatsApp Us
            </a>
          </div>

          <div className="cba-lp-trust">
            <span>✓</span>
            Discuss your cheque bounce matter with our team
          </div>

          <div className="cba-lp-phone">
            Call us directly: <a href={CALL_URL}>{PHONE}</a>
          </div>
        </div>

        <div className="cba-lp-hero-image">
          <div className="cba-lp-image-glow" />
          <Image
            src="/hero-team.png"
            alt="Cheque Bounce Advisor expert team"
            width={650}
            height={750}
            priority
            className="cba-lp-team-image"
          />
        </div>
      </section>
<LandingLeadForm />
      {/* INTRODUCTION */}
      <section className="cba-lp-section cba-lp-introduction">
        <div className="cba-lp-section-heading">
          <span className="cba-lp-eyebrow">HOW WE CAN HELP</span>
          <h2>
            Facing a Cheque Bounce Problem?
            <br />
            <span>Let&apos;s Understand Your Situation.</span>
          </h2>
          <p>
            A bounced cheque can create financial and legal concerns.
            Understanding your situation is the first step towards
            deciding what to do next.
          </p>
        </div>

        <div className="cba-lp-help-grid">
          <article className="cba-lp-help-card">
            <div className="cba-lp-card-number">01</div>
            <h3>Cheque Bounce Matters</h3>
            <p>
              Get assistance in understanding cheque dishonour
              matters and the steps that may be available.
            </p>
          </article>

          <article className="cba-lp-help-card">
            <div className="cba-lp-card-number">02</div>
            <h3>Cheque Amount Recovery</h3>
            <p>
              Understand possible options for pursuing recovery
              of the amount involved in your cheque matter.
            </p>
          </article>

          <article className="cba-lp-help-card">
            <div className="cba-lp-card-number">03</div>
            <h3>Cheque Misuse Matters</h3>
            <p>
              Discuss concerns involving misuse of a cheque
              and understand the next steps for your situation.
            </p>
          </article>
        </div>
      </section>

      {/* WHY CBA */}
      <section className="cba-lp-why">
        <div className="cba-lp-why-content">
          <span className="cba-lp-eyebrow">WHY CHEQUE BOUNCE ADVISOR</span>
          <h2>
            The Right Guidance
            <br />
            <span>Starts With a Conversation.</span>
          </h2>

          <p>
            Every cheque bounce matter has its own circumstances.
            Our team helps you understand your concern and connects
            you with experienced associates for appropriate assistance.
          </p>

          <ul>
            <li>Understand your cheque bounce concern</li>
            <li>Discuss cheque recovery and misuse matters</li>
            <li>Get assistance based on your situation</li>
          </ul>

          <a
            href={CALL_URL}
            className="cba-lp-call cba-lp-why-button"
            onClick={(e) => {
              e.preventDefault();
              trackConversion("call", CALL_URL);
            }}
          >
            Talk to Our Team <span>→</span>
          </a>
        </div>

        <div className="cba-lp-contact-card">
          <div className="cba-lp-contact-icon">☎</div>
          <span>NEED ASSISTANCE?</span>
          <h3>Let&apos;s Talk About Your Matter.</h3>
          <p>Speak with our team to discuss your concern.</p>
          <a href={CALL_URL}>{PHONE}</a>
        </div>
      </section>

      {/* PROCESS */}
      <section className="cba-lp-section cba-lp-process">
        <div className="cba-lp-section-heading">
          <span className="cba-lp-eyebrow">GET STARTED</span>
          <h2>How to Get Started</h2>
          <p>Start with a conversation. Understand your options.</p>
        </div>

        <div className="cba-lp-process-grid">
          <div className="cba-lp-process-step">
            <span>01</span>
            <h3>Contact Us</h3>
            <p>Call or WhatsApp our team with your query.</p>
          </div>

          <div className="cba-lp-process-step">
            <span>02</span>
            <h3>Discuss Your Matter</h3>
            <p>Share the relevant details of your cheque matter.</p>
          </div>

          <div className="cba-lp-process-step">
            <span>03</span>
            <h3>Understand Next Steps</h3>
            <p>Understand the assistance and options available.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="cba-lp-section cba-lp-faq">
        <div className="cba-lp-section-heading">
          <span className="cba-lp-eyebrow">COMMON QUESTIONS</span>
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="cba-lp-faq-list">
          {faqs.map((faq, index) => (
            <details className="cba-lp-faq-item" key={index}>
              <summary>
                {faq.question}
                <span>+</span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cba-lp-final-cta">
        <span>CHEQUE BOUNCE ADVISOR</span>
        <h2>Need Assistance With a Cheque Bounce Matter?</h2>
        <p>Connect with our team and discuss your concern.</p>

        <div className="cba-lp-actions cba-lp-final-actions">
          <a
            href={CALL_URL}
            className="cba-lp-call"
            onClick={(e) => {
              e.preventDefault();
              trackConversion("call", CALL_URL);
            }}
          >
            ☎ Call Now
          </a>

          <a
            href={WHATSAPP_URL}
            className="cba-lp-whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              trackConversion("whatsapp", WHATSAPP_URL);
            }}
          >
            ◉ WhatsApp Us
          </a>
        </div>
      </section>

      {/* MOBILE FIXED CTA */}
      <div className="cba-lp-mobile-bar">
        <a
          href={CALL_URL}
          onClick={(e) => {
            e.preventDefault();
            trackConversion("call", CALL_URL);
          }}
        >
          ☎ Call Now
        </a>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            trackConversion("whatsapp", WHATSAPP_URL);
          }}
        >
          ◉ WhatsApp
        </a>
      </div>

      <div className="cba-lp-disclaimer">
        Cheque Bounce Advisor provides assistance and coordination
        services. Legal advice and representation, where required,
        should be obtained from a qualified legal professional.
        Outcomes depend on the facts and circumstances of each matter.
      </div>
    </div>
  );
}
