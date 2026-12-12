/* eslint-disable @next/next/no-img-element -- Images are selected from verified media records. */
import Link from "next/link";

export type PublishedProject = {
  id: string; slug: string; title: string; clientName: string; industry: string | null; services: string | null;
  projectUrl: string | null; summary: string; challenge: string; approach: string; outcome: string | null;
  coverMedia: { url: string; altText: string | null } | null;
};

export function PublishedProjects({ projects }: { projects: PublishedProject[] }) {
  return <div className="published-projects">{projects.map((project, index) => <article className={`published-project${project.coverMedia ? "" : " is-text-only"}`} id={project.slug} key={project.id}>
    {project.coverMedia && <Link className="published-project-image" href={`/portfolio/${project.slug}/`} aria-label={`Read ${project.title} case study`}><img src={project.coverMedia.url} alt={project.coverMedia.altText || `${project.title} project image`} loading="lazy" /></Link>}
    <div className="published-project-copy"><p className="eyebrow">{String(index + 1).padStart(2, "0")} / {project.industry || "Client project"}</p><h3>{project.title}</h3><p className="published-project-client">For {project.clientName}</p><p className="published-project-summary">{project.summary}</p>
      {project.services && <p className="published-project-services"><strong>Work:</strong> {project.services}</p>}
      <Link className="published-project-link" href={`/portfolio/${project.slug}/`}>Read the case study <span aria-hidden="true">↗</span></Link>
    </div>
  </article>)}</div>;
}
