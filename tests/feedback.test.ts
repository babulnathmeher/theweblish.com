import assert from "node:assert/strict";
import test from "node:test";
import { validateFeedback } from "../src/features/feedback/validation";

const validFeedback = {
  name: "A Client",
  email: "client@example.com",
  company: "Example Ltd",
  projectType: "Website development",
  overallRating: "5",
  communicationRating: "4",
  qualityRating: "5",
  timelinessRating: "4",
  recommend: "YES",
  feedback: "The team communicated clearly and delivered excellent work.",
  improvement: "A shorter handover meeting would help.",
  permissionToPublish: false,
  consent: true,
  sourcePage: "https://theweblish.com/customer-satisfaction/",
  website: "",
};

test("accepts a valid customer feedback submission", () => {
  const result = validateFeedback(validFeedback);
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.overallRating, 5);
});

test("rejects ratings outside the one-to-five range", () => {
  const result = validateFeedback({ ...validFeedback, qualityRating: 6 });
  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.fields.qualityRating);
});

test("requires consent and rejects the honeypot", () => {
  const noConsent = validateFeedback({ ...validFeedback, consent: false });
  const bot = validateFeedback({ ...validFeedback, website: "https://spam.example" });
  assert.equal(noConsent.success, false);
  assert.equal(bot.success, false);
});

test("requires useful written feedback", () => {
  const result = validateFeedback({ ...validFeedback, feedback: "Good" });
  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.fields.feedback);
});
