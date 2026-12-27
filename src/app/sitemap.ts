import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/config/site";
import { publishedFilter } from "@/features/blogs/visibility";
import { publishedServiceWhere, isNewManagedService } from "@/features/services/public";
import { isCoreServiceSlug, servicePath } from "@/features/services/validation";
import { serviceCmsEnabled } from "@/features/services/config";
import { publishedPortfolioWhere } from "@/features/portfolio/visibility";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: { slug: string; updatedAt: Date }[] = [];
  try {
    posts = await prisma.blogPost.findMany({ where: publishedFilter(), select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" } });
  } catch {
    // Keep the sitemap endpoint available when the content database is offline.
  }
  let services: { slug: string; updatedAt: Date }[] = [];
  let projects: { slug: string; updatedAt: Date }[] = [];
  if (serviceCmsEnabled()) {
    try {
      services = await prisma.service.findMany({ where: { ...publishedServiceWhere(), indexable: true }, select: { slug: true, updatedAt: true } });
    } catch {
      // Older sites can still build their sitemap when the service table is unavailable.
    }
  }
  try {
    projects = await prisma.portfolioProject.findMany({ where: { ...publishedPortfolioWhere(), indexable: true }, select: { slug: true, updatedAt: true } });
  } catch {
    // Older sites can still build their sitemap when the portfolio table is unavailable.
  }
  const origin = siteUrl.replace(/\/$/, "");
  return [
    ...(posts.length ? [{ url: `${origin}/blog/`, changeFrequency: "weekly" as const }] : []),
    ...posts.map((post) => ({ url: `${origin}/${post.slug}/`, lastModified: post.updatedAt, changeFrequency: "monthly" as const })),
    ...services.filter((service) => isNewManagedService(service.slug) || isCoreServiceSlug(service.slug)).map((service) => ({ url: `${origin}${servicePath(service.slug)}`, lastModified: service.updatedAt, changeFrequency: "monthly" as const })),
    ...projects.map((project) => ({ url: `${origin}/portfolio/${project.slug}/`, lastModified: project.updatedAt, changeFrequency: "monthly" as const })),
  ];
}
