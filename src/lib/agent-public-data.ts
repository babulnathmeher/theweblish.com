import { agentPages, businessAddress, businessName, businessPhone, legalName, publicOrigin } from "@/config/agent-content";

export const agentPublicData = {
  name: businessName,
  legalName,
  url: publicOrigin,
  telephone: businessPhone,
  address: businessAddress,
  services: ["Website development", "Web design", "Digital marketing"],
  pages: agentPages.map((page) => ({ title: page.title, url: `${publicOrigin}${page.path}`, description: page.description })),
};

export const siteInfoTool = {
  name: "get_site_info",
  title: "Get The Weblish site information",
  description: "Read The Weblish's public business identity, phone, services, and key page URLs. Does not submit enquiries.",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
};
