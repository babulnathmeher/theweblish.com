import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { updateCustomerFeedback } from "@/features/feedback/actions";

const statuses = ["NEW", "REVIEWED", "APPROVED", "ARCHIVED"] as const;
const ratingLabels: Record<string, string> = { overallRating: "Overall", communicationRating: "Communication", qualityRating: "Quality", timelinessRating: "Timeliness" };

export default async function FeedbackDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!id || id.length > 64) notFound();
  const item = await prisma.customerFeedback.findUnique({ where: { id } });
  if (!item) notFound();
  const ratings = Object.entries(ratingLabels).map(([key, label]) => ({ label, value: item[key as keyof typeof item] as number }));
  return <main className="admin-ticket-detail admin-feedback-detail">
    <Link className="admin-ticket-back" href="/admin/feedback/">← Back to feedback inbox</Link>
    <div className="admin-page-heading"><div><p className="admin-eyebrow">INSIGHTS / FEEDBACK DETAIL</p><h1>{item.name}</h1><p>{item.company || item.projectType || "Customer response"}</p></div><span className={`admin-ticket-status is-${item.status.toLowerCase()}`}>{item.status.charAt(0) + item.status.slice(1).toLowerCase()}</span></div>
    <div className="admin-ticket-detail-grid"><div className="admin-ticket-main-column">
      <section className="admin-ticket-card"><div className="admin-ticket-card-heading"><span>01 / SATISFACTION</span><h2>Experience scores</h2></div><div className="admin-feedback-rating-grid">{ratings.map((rating) => <div key={rating.label}><span>{rating.label}</span><strong>{rating.value}<small>/5</small></strong><p aria-label={`${rating.value} out of 5 stars`}>{"★".repeat(rating.value)}{"☆".repeat(5-rating.value)}</p></div>)}</div><dl className="admin-ticket-facts"><div><dt>Would recommend</dt><dd>{item.recommend === "YES" ? "Yes" : item.recommend === "MAYBE" ? "Maybe" : "Not yet"}</dd></div><div><dt>Project or service</dt><dd>{item.projectType || "—"}</dd></div></dl></section>
      <section className="admin-ticket-card"><div className="admin-ticket-card-heading"><span>02 / RESPONSE</span><h2>Written feedback</h2></div><h3 className="admin-feedback-prompt">What went well?</h3><p className="admin-ticket-description">{item.feedback}</p><h3 className="admin-feedback-prompt">What could we improve?</h3><p className="admin-ticket-description">{item.improvement || "No improvement suggestion was provided."}</p></section>
    </div><aside className="admin-ticket-side-column">
      <section className="admin-ticket-card"><div className="admin-ticket-card-heading"><span>RESPONDENT</span><h2>Customer details</h2></div><dl className="admin-ticket-facts"><div><dt>Name</dt><dd>{item.name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${item.email}`}>{item.email}</a></dd></div><div><dt>Company</dt><dd>{item.company || "—"}</dd></div><div><dt>Received</dt><dd><time dateTime={item.createdAt.toISOString()}>{item.createdAt.toLocaleString("en-IN")}</time></dd></div><div><dt>Publication permission</dt><dd>{item.permissionToPublish ? "Granted" : "Not granted"}</dd></div><div><dt>Consent recorded</dt><dd>{item.consentAt.toLocaleString("en-IN")}</dd></div></dl></section>
      <section className="admin-ticket-card"><div className="admin-ticket-card-heading"><span>WORKFLOW</span><h2>Review response</h2></div><form action={updateCustomerFeedback} className="admin-ticket-action-form"><input type="hidden" name="id" value={item.id} /><label>Status<select name="status" required defaultValue={item.status}>{statuses.map((status) => <option key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</option>)}</select></label><label>Internal note<textarea name="internalNote" maxLength={3000} rows={6} defaultValue={item.internalNote || ""} placeholder="Record a follow-up, insight, or publication note." /></label><button type="submit">Save review</button></form><p className="admin-ticket-private-note">Internal notes are never shown to customers.</p></section>
    </aside></div>
  </main>;
}
