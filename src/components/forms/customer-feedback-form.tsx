"use client";

import { FormEvent, useState } from "react";

type SubmitState = "idle" | "sending" | "sent";
const ratingLabels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

function RatingField({ name, label }: { name: string; label: string }) {
  return (
    <fieldset className="feedback-rating-field">
      <legend>{label}</legend>
      <div className="feedback-rating-options">
        {ratingLabels.map((ratingLabel, index) => {
          const value = index + 1;
          return <label key={value}><input type="radio" name={name} value={value} required /><span aria-hidden="true">{value}</span><small>{ratingLabel}</small></label>;
        })}
      </div>
    </fieldset>
  );
}

export function CustomerFeedbackForm() {
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState("");

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setState("sending");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, FormDataEntryValue | boolean> = Object.fromEntries(formData.entries());
    payload.permissionToPublish = formData.has("permissionToPublish");
    payload.consent = formData.has("consent");
    payload.sourcePage = window.location.href;
    try {
      const response = await fetch("/api/feedback/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = (await response.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!response.ok) throw new Error(result?.message || result?.error || "We could not save your feedback. Please try again.");
      form.reset();
      setState("sent");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "We could not save your feedback.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return <div className="feedback-success" role="status"><span className="feedback-success-icon" aria-hidden="true">✓</span><p className="eyebrow">Feedback received</p><h2>Thank you for helping us improve.</h2><p>Your response has been delivered privately to our team. We appreciate the time you took to share it.</p><button className="button button-secondary" type="button" onClick={() => setState("idle")}>Send another response</button></div>;
  }

  return (
    <form className="customer-feedback-form" onSubmit={submitFeedback}>
      <div className="feedback-form-heading"><p className="eyebrow">Project feedback</p><h2>Share your experience</h2><p>Fields marked with an asterisk are required. Your answers are reviewed by The Weblish team.</p></div>
      <div className="feedback-form-grid">
        <label className="feedback-field"><span>Name *</span><input name="name" type="text" autoComplete="name" maxLength={120} required /></label>
        <label className="feedback-field"><span>Email *</span><input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label className="feedback-field"><span>Company</span><input name="company" type="text" autoComplete="organization" maxLength={191} /></label>
        <label className="feedback-field"><span>Project or service</span><input name="projectType" type="text" maxLength={191} placeholder="e.g. Website development" /></label>
      </div>
      <div className="feedback-rating-section">
        <div><p className="feedback-section-label">Rate your experience</p><p className="feedback-section-help">Choose one response from 1 (poor) to 5 (excellent).</p></div>
        <RatingField name="overallRating" label="Overall experience *" />
        <RatingField name="communicationRating" label="Communication *" />
        <RatingField name="qualityRating" label="Quality of work *" />
        <RatingField name="timelinessRating" label="Timeliness *" />
      </div>
      <fieldset className="feedback-recommend-field"><legend>Would you recommend The Weblish? *</legend><div>{[["YES", "Yes"], ["MAYBE", "Maybe"], ["NO", "Not yet"]].map(([value, label]) => <label key={value}><input type="radio" name="recommend" value={value} required /><span>{label}</span></label>)}</div></fieldset>
      <label className="feedback-field feedback-field-wide"><span>What went well? *</span><textarea name="feedback" rows={6} minLength={20} maxLength={5000} required placeholder="Tell us what was useful, effective, or memorable about the project." /></label>
      <label className="feedback-field feedback-field-wide"><span>What could we improve?</span><textarea name="improvement" rows={4} maxLength={3000} placeholder="Your honest suggestions help us serve clients better." /></label>
      <div className="feedback-consents">
        <label><input type="checkbox" name="permissionToPublish" /><span>The Weblish may quote this feedback publicly after reviewing it. My name or company will only be used with approval.</span></label>
        <label><input type="checkbox" name="consent" required /><span>I agree that The Weblish may store and review this response to improve its services. *</span></label>
      </div>
      <label className="feedback-honeypot" aria-hidden="true">Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      {error ? <p className="feedback-form-error" role="alert">{error}</p> : null}
      <div className="feedback-submit-row"><button className="button button-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending feedback…" : "Submit feedback"}</button><p>Your response is private unless you explicitly allow publication.</p></div>
    </form>
  );
}
