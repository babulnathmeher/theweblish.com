import { agentPages, businessPhone, publicOrigin } from "@/config/agent-content";

export function GET() {
  const links = agentPages.map((page) => `- [${page.title}](${publicOrigin}${page.path}): ${page.description}.`).join("\n");
  const markdown = `# The Weblish\n\nThe Weblish (Weblish Technologies Pvt. Ltd.) is a digital agency for website development, design, and digital marketing.\n\n## Services\n\n- Website development: ${publicOrigin}/website-development/\n- Web design: ${publicOrigin}/web-design-company-in-bhubaneswar/\n- Digital marketing: ${publicOrigin}/marketing-company-in-bhubaneswar/\n\n## Pages\n\n${links}\n\n## Contact\n\nTelephone: ${businessPhone} (${publicOrigin}/contact/). General enquiries can use the contact page.\n\nTerms are being prepared; the terms page is a publication notice, not an agreement.\n`;
  return new Response(markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Vary": "Accept", "Cache-Control": "public, max-age=300" } });
}
