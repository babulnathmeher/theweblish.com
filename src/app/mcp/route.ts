import { agentPublicData, siteInfoTool } from "@/lib/agent-public-data";

const protocolVersion = "2025-06-18";
const responseHeaders = { "Cache-Control": "no-store" };

type RpcRequest = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };

function error(id: unknown, code: number, message: string, status = 200) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, { status, headers: responseHeaders });
}

export async function POST(request: Request) {
  // This public endpoint exposes fixed, read-only facts only.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json")) return error(null, -32600, "Content-Type must be application/json", 415);
  if (Number(request.headers.get("content-length") || 0) > 16_384) return error(null, -32600, "Request too large", 413);

  let body: RpcRequest;
  try {
    const raw = await request.text();
    if (raw.length > 16_384) return error(null, -32600, "Request too large", 413);
    body = JSON.parse(raw);
  } catch { return error(null, -32700, "Invalid JSON", 400); }
  if (!body || Array.isArray(body) || body.jsonrpc !== "2.0" || typeof body.method !== "string") return error(null, -32600, "Invalid JSON-RPC request", 400);
  if (body.id !== undefined && typeof body.id !== "number" && typeof body.id !== "string") return error(null, -32600, "Invalid request id", 400);
  if (body.id === undefined) return new Response(null, { status: 202, headers: responseHeaders });

  let result: unknown;
  if (body.method === "initialize") {
    result = { protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "theweblish-public", version: "1.0.0", title: "The Weblish public information" }, instructions: "Public read-only site facts. Use the contact page for enquiries." };
  } else if (body.method === "ping") {
    result = {};
  } else if (body.method === "tools/list") {
    result = { tools: [siteInfoTool] };
  } else if (body.method === "tools/call") {
    const params = body.params;
    if (!params || typeof params !== "object" || Array.isArray(params) || (params as { name?: unknown }).name !== siteInfoTool.name) return error(body.id, -32602, "Unknown tool");
    result = { content: [{ type: "text", text: JSON.stringify(agentPublicData) }], structuredContent: agentPublicData };
  } else {
    return error(body.id, -32601, "Method not found");
  }
  return Response.json({ jsonrpc: "2.0", id: body.id, result }, { headers: responseHeaders });
}

export function GET() { return new Response(null, { status: 405, headers: { Allow: "POST" } }); }
export function DELETE() { return new Response(null, { status: 405, headers: { Allow: "POST" } }); }
