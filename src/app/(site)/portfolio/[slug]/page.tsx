/* eslint-disable @next/next/no-img-element -- Portfolio images are selected from verified media records. */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CtaBand } from "@/components/site/site-ui";
import { publishedPortfolioWhere } from "@/features/portfolio/visibility";
import { portfolioPointMarkdown, portfolioTechnologyList } from "@/features/portfolio/presentation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const getProject = cache((slug: string) => prisma.portfolioProject.findFirst({
  where: { slug, ...publishedPortfolioWhere() },
  include: { coverMedia: { select: { url: true, altText: true } } },
}));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false, follow: false } };
  const title = project.seoTitle || project.title;
  const description = project.seoDescription || project.summary;
  return {
    title,
    description,
    alternates: { canonical: `/portfolio/${project.slug}/` },
    robots: { index: project.indexable, follow: project.indexable },
    openGraph: { title, description, type: "article", images: project.coverMedia ? [{ url: project.coverMedia.url, alt: project.coverMedia.altText || project.title }] : undefined },
  };
}

export default async function PortfolioProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const technologies = portfolioTechnologyList(project.technologies);

  const chapters = [
    { number: "01", label: "The challenge", content: project.challenge },
    { number: "02", label: "Our approach", content: project.approach },
    ...(project.outcome ? [{ number: "03", label: "The outcome", content: project.outcome }] : []),
  ];

  return <main className="portfolio-detail-page">
    <section className="portfolio-detail-hero">
      <div className="site-container">
        <Link className="portfolio-detail-back" href="/our-clients/">← All client work</Link>
        <div className="portfolio-detail-hero-grid">
          <div className="portfolio-detail-heading">
            <p className="editorial-kicker"><span aria-hidden="true" /> {project.industry || "Client project"}</p>
            <h1>{project.title}</h1>
          </div>
          <div className="portfolio-detail-intro">
            <p>{project.summary}</p>
            <span>Project for <strong>{project.clientName}</strong></span>
          </div>
        </div>
      </div>
    </section>

    {project.coverMedia && <figure className="site-container portfolio-detail-cover"><img src={project.coverMedia.url} alt={project.coverMedia.altText || `${project.title} project`} /><figcaption>{project.title} · {project.clientName}</figcaption></figure>}

    <section className="site-container portfolio-detail-body">
      <aside className="portfolio-detail-facts" aria-label="Project details">
        <p className="eyebrow">Project details</p>
        <dl>
          <div><dt>Client</dt><dd>{project.clientName}</dd></div>
          {project.industry && <div><dt>Industry</dt><dd>{project.industry}</dd></div>}
          {project.services && <div><dt>Services</dt><dd>{project.services}</dd></div>}
          {technologies.length > 0 && <div><dt>Technologies</dt><dd><span className="portfolio-technology-list">{technologies.map((technology) => <span key={technology}>{technology}</span>)}</span></dd></div>}
        </dl>
        {project.projectUrl && <a href={project.projectUrl} target="_blank" rel="noopener noreferrer">Visit live project <span aria-hidden="true">↗</span></a>}
      </aside>
      <div className="portfolio-detail-story">
        {chapters.map((chapter) => <article key={chapter.number}>
          <header><span>{chapter.number}</span><h2>{chapter.label}</h2></header>
          <div className="portfolio-detail-prose"><Markdown skipHtml remarkPlugins={[remarkGfm]}>{portfolioPointMarkdown(chapter.content)}</Markdown></div>
        </article>)}
      </div>
    </section>

    <section className="site-container portfolio-detail-next"><p className="eyebrow">More work</p><h2>Every strong project starts with <em>a clear conversation.</em></h2><Link href="/our-clients/">Explore more case studies <span aria-hidden="true">↗</span></Link></section>
    <CtaBand title="Have a project in mind?" text="Tell us what you are planning, what needs to change, and where you want the work to take your business." />
  </main>;
}
