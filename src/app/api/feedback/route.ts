import { validateFeedback } from "@/features/feedback/validation";
import { prisma } from "@/lib/prisma";
import { consumeEnquiryRateLimit } from "@/lib/rate-limit";
import { trustedRequestOrigin } from "@/lib/request-origin";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 16 * 1024;

async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

export async function POST(request: Request) {
  const origin = trustedRequestOrigin(request);
  if (!origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return Response.json({ error: "Send JSON." }, { status: 415 });
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES) return Response.json({ error: "Request is too large." }, { status: 413 });
  const body = await readBody(request);
  if (body === null) return Response.json({ error: "Request is too large." }, { status: 413 });
  let payload: unknown;
  try { payload = JSON.parse(body); } catch { return Response.json({ error: "Invalid JSON." }, { status: 400 }); }
  const result = validateFeedback(payload);
  if (!result.success) return Response.json({ error: "Check the form fields.", fields: result.fields }, { status: 422 });
  const source = new URL(result.data.sourcePage);
  if (source.origin !== origin || source.pathname !== "/customer-satisfaction/" || source.username || source.password) return Response.json({ error: "Invalid source page." }, { status: 422 });
  try {
    if (!await consumeEnquiryRateLimit(`feedback:email:${result.data.email.toLowerCase()}`)) return Response.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    const ip = process.env.TRUST_PROXY_IP_HEADER === "true" ? request.headers.get("x-real-ip") : null;
    if (ip && !await consumeEnquiryRateLimit(`feedback:ip:${ip}`)) return Response.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    await prisma.customerFeedback.create({ data: {
      name: result.data.name, email: result.data.email.toLowerCase(), company: result.data.company || null,
      projectType: result.data.projectType || null, overallRating: result.data.overallRating,
      communicationRating: result.data.communicationRating, qualityRating: result.data.qualityRating,
      timelinessRating: result.data.timelinessRating, recommend: result.data.recommend,
      feedback: result.data.feedback, improvement: result.data.improvement || null,
      permissionToPublish: result.data.permissionToPublish, consentAt: new Date(), sourcePage: result.data.sourcePage,
    } });
    return Response.json({ success: true }, { status: 201 });
  } catch {
    console.error("Customer feedback persistence failed");
    return Response.json({ error: "We could not save your feedback right now. Please try again later." }, { status: 503 });
  }
}
