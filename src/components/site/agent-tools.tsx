"use client";

import { useEffect } from "react";
import { agentPages, businessAddress, businessName, businessPhone, publicOrigin } from "@/config/agent-content";

type BrowserTool = {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, never>; additionalProperties: false };
  execute: () => { name: string; url: string; telephone: string; address: typeof businessAddress; pages: { title: string; url: string; description: string }[] };
};

type ModelContext = {
  registerTool: (tool: BrowserTool) => void | Promise<void>;
  unregisterTool?: (name: string) => void | Promise<void>;
};

export function AgentTools() {
  useEffect(() => {
    const modern = document as Document & { modelContext?: ModelContext };
    const legacy = navigator as Navigator & { modelContext?: ModelContext };
    const context = modern.modelContext ?? legacy.modelContext;
    if (!context?.registerTool) return;

    const name = "get_the_weblish_site_info";
    let active = true;
    void Promise.resolve(context.registerTool({
      name,
      description: "Get The Weblish's public business phone and links to its about, services, apps, blog, contact, and terms pages. Read-only; does not submit a form.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        name: businessName,
        url: publicOrigin,
        telephone: businessPhone,
        address: businessAddress,
        pages: agentPages.map((page) => ({ title: page.title, url: `${publicOrigin}${page.path}`, description: page.description })),
      }),
    })).then(() => {
      if (!active) void context.unregisterTool?.(name);
    }).catch(() => {
      // The experimental browser API may decline registration; normal site navigation still works.
    });
    return () => { active = false; void context.unregisterTool?.(name); };
  }, []);
  return null;
}
