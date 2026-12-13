import { z } from "zod";

const rating = z.coerce.number().int().min(1, "Choose a rating.").max(5, "Choose a rating from 1 to 5.");

export const feedbackSchema = z.strictObject({
  name: z.string().trim().min(2, "Enter your name.").max(191, "Name is too long."),
  email: z.email("Enter a valid email address.").max(191, "Email address is too long."),
  company: z.string().trim().max(191, "Company name is too long.").optional().default(""),
  projectType: z.string().trim().max(191, "Project type is too long.").optional().default(""),
  overallRating: rating,
  communicationRating: rating,
  qualityRating: rating,
  timelinessRating: rating,
  recommend: z.enum(["YES", "MAYBE", "NO"], { error: "Choose a recommendation." }),
  feedback: z.string().trim().min(20, "Please share at least 20 characters of feedback.").max(5000, "Feedback is too long."),
  improvement: z.string().trim().max(3000, "Improvement note is too long.").optional().default(""),
  permissionToPublish: z.boolean(),
  consent: z.literal(true, { error: "Please agree to the feedback terms." }),
  sourcePage: z.url("Invalid source page.").max(2048, "Source page is too long."),
  website: z.string().max(0, "Invalid form submission.").optional().default(""),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export function validateFeedback(value: unknown) {
  const result = feedbackSchema.safeParse(value);
  if (result.success) return { success: true as const, data: result.data };
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return { success: false as const, fields };
}
