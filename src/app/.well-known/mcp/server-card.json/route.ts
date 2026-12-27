import { publicOrigin } from "@/config/agent-content";
import { siteInfoTool } from "@/lib/agent-public-data";

export function GET() {
  return Response.json({
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: "2025-06-18",
    serverInfo: { name: "theweblish-public", title: "The Weblish public information", version: "1.0.0" },
    description: "Read-only public information about The Weblish and its website.",
    iconUrl: `${publicOrigin}/images/logo.png`,
    transport: { type: "streamable-http", endpoint: `${publicOrigin}/mcp/` },
    capabilities: { tools: {} },
    authentication: { required: false, schemes: [] },
    tools: [siteInfoTool],
  }, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "public, max-age=3600" } });
}
