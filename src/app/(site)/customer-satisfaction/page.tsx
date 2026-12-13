import type { Metadata } from "next";
import { CustomerFeedbackForm } from "@/components/forms/customer-feedback-form";

export const metadata: Metadata = {
  title: "Customer Satisfaction | The Weblish",
  description: "Share feedback about your experience working with The Weblish.",
  robots: { index: false, follow: false },
};

export default function CustomerSatisfactionPage() {
  return (
    <main className="feedback-page">
      <section className="feedback-hero">
        <div className="site-container feedback-hero-grid">
          <div><p className="eyebrow">Customer satisfaction</p><h1>Tell us how the project <em>felt.</em></h1><p className="feedback-hero-copy">Great work starts with listening. Your candid feedback helps us protect what works and improve what does not.</p><a className="button button-primary" href="#share-feedback">Share your feedback</a></div>
          <div className="feedback-hero-card" aria-label="Five out of five stars"><div className="feedback-hero-stars" aria-hidden="true">★★★★★</div><blockquote>Clear feedback creates better partnerships, stronger processes, and more useful digital products.</blockquote><span>Private by default · About 3 minutes</span></div>
        </div>
      </section>
      <section className="feedback-form-section" id="share-feedback">
        <div className="site-container feedback-form-layout">
          <aside className="feedback-form-aside"><p className="eyebrow">Before you begin</p><h2>Honest answers are the most valuable.</h2><ol><li><span>01</span><div><strong>Rate the experience</strong><p>Score communication, delivery, quality, and the overall engagement.</p></div></li><li><span>02</span><div><strong>Share the detail</strong><p>Tell us what worked and what we should do better next time.</p></div></li><li><span>03</span><div><strong>Stay in control</strong><p>Your response stays private unless you separately permit a public quote.</p></div></li></ol></aside>
          <CustomerFeedbackForm />
        </div>
      </section>
    </main>
  );
}
