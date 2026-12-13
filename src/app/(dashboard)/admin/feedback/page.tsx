import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { TablePagination } from "@/components/admin/table-pagination";

const statuses = ["NEW", "REVIEWED", "APPROVED", "ARCHIVED"] as const;
const PAGE_SIZES = [10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 25;
const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; rating?: string; page?: string; perPage?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = statuses.find((value) => value === params.status);
  const ratingNumber = Number(params.rating);
  const rating = Number.isInteger(ratingNumber) && ratingNumber >= 1 && ratingNumber <= 5 ? ratingNumber : undefined;
  const requestedSize = Number(params.perPage);
  const pageSize = PAGE_SIZES.includes(requestedSize) ? requestedSize : DEFAULT_PAGE_SIZE;
  const requestedPage = Number(params.page || 1);
  const where = { ...(status ? { status } : {}), ...(rating ? { overallRating: rating } : {}), ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { company: { contains: q } }, { projectType: { contains: q } }, { feedback: { contains: q } }] } : {}) };
  const [total, fresh, approved, aggregate, filtered] = await Promise.all([prisma.customerFeedback.count(), prisma.customerFeedback.count({ where: { status: "NEW" } }), prisma.customerFeedback.count({ where: { status: "APPROVED" } }), prisma.customerFeedback.aggregate({ _avg: { overallRating: true } }), prisma.customerFeedback.count({ where })]);
  const pages = Math.max(1, Math.ceil(filtered / pageSize));
  const page = Math.min(Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1, pages);
  const feedback = await prisma.customerFeedback.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize, select: { id: true, name: true, email: true, company: true, projectType: true, overallRating: true, recommend: true, status: true, createdAt: true } });
  function href(nextStatus: string | undefined) { const search = new URLSearchParams(); if (q) search.set("q", q); if (nextStatus) search.set("status", nextStatus); if (rating) search.set("rating", String(rating)); if (pageSize !== DEFAULT_PAGE_SIZE) search.set("perPage", String(pageSize)); return `/admin/feedback/${search.size ? `?${search}` : ""}`; }
  return <main className="admin-contacts-page">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">INSIGHTS / CUSTOMER EXPERIENCE</p><h1>Customer <em>feedback.</em></h1><p>Review satisfaction scores, written responses, publication permission, and improvement opportunities.</p></div><Link className="admin-primary-link" href="/customer-satisfaction/" target="_blank" rel="noopener noreferrer">View public form <span aria-hidden="true">↗</span></Link></div>
    <div className="admin-services-stats admin-feedback-stats"><div><span>ALL RESPONSES</span><strong>{total}</strong><small>Submitted feedback</small></div><div><span>NEW</span><strong>{fresh}</strong><small>Awaiting review</small></div><div><span>AVERAGE SCORE</span><strong>{aggregate._avg.overallRating?.toFixed(1) ?? "—"}</strong><small>Out of 5</small></div><div><span>APPROVED</span><strong>{approved}</strong><small>Ready for use</small></div></div>
    <section className="admin-posts-panel"><div className="admin-posts-panel-heading"><div><span>FEEDBACK INBOX</span><h2>Manage responses</h2></div><p>{filtered} {filtered === 1 ? "response" : "responses"} found</p></div>
      <nav className="admin-post-tabs" aria-label="Filter feedback by status"><Link href={href(undefined)} className={!status ? "is-active" : ""}>All <span>{total}</span></Link>{statuses.map((item) => <Link key={item} href={href(item)} className={status === item ? "is-active" : ""}>{item.charAt(0) + item.slice(1).toLowerCase()}</Link>)}</nav>
      <form className="admin-ticket-filters" action="/admin/feedback/" method="get">{status && <input type="hidden" name="status" value={status} />}<label>Search respondent or feedback<input name="q" defaultValue={q} maxLength={100} placeholder="Name, email, company, project…" /></label><label>Overall score<select name="rating" defaultValue={rating || ""}><option value="">All scores</option>{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></label><button type="submit">Apply filters</button>{(q || rating) && <Link href={href(status)}>Clear filters</Link>}</form>
      <div className="admin-posts-table-wrap"><table className="admin-ticket-table"><caption className="sr-only">Customer feedback</caption><thead><tr><th>Respondent</th><th>Project</th><th>Score</th><th>Recommend</th><th>Status</th><th>Received</th><th>Action</th></tr></thead><tbody>{feedback.map((item) => <tr key={item.id}><td><Link className="admin-ticket-reference" href={`/admin/feedback/${item.id}/`}>{item.name}</Link><small>{item.company || item.email}</small></td><td><strong>{item.projectType || "Not specified"}</strong></td><td><span className="admin-feedback-score">{item.overallRating}<small>/5</small></span></td><td>{item.recommend === "YES" ? "Yes" : item.recommend === "MAYBE" ? "Maybe" : "Not yet"}</td><td><span className={`admin-ticket-status is-${item.status.toLowerCase()}`}>{item.status.charAt(0) + item.status.slice(1).toLowerCase()}</span></td><td><time dateTime={item.createdAt.toISOString()}>{dateFormatter.format(item.createdAt)}</time></td><td><Link className="admin-ticket-open" href={`/admin/feedback/${item.id}/`}>Review <span aria-hidden="true">↗</span></Link></td></tr>)}{!feedback.length && <tr><td colSpan={7}><div className="admin-posts-empty"><strong>No feedback found</strong><p>New customer responses will appear here.</p></div></td></tr>}</tbody></table></div>
      <TablePagination path="/admin/feedback/" filters={{ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(rating ? { rating: String(rating) } : {}) }} page={page} perPage={pageSize} total={filtered} label="Feedback responses" />
    </section>
  </main>;
}
