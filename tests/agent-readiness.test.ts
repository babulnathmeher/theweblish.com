import assert from "node:assert/strict";
import { test } from "node:test";
import { GET as getCard } from "../src/app/.well-known/mcp/server-card.json/route";
import { GET as getMarkdown } from "../src/app/home.md/route";
import { POST as postMcp } from "../src/app/mcp/route";
import robots from "../src/app/robots";
import { proxy } from "../src/proxy";
import { NextRequest } from "next/server";

test("discovery card advertises a real read-only tool and endpoint", async () => {
  const response = getCard();
  const card = await response.json();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/json");
  assert.equal(card.transport.endpoint, "https://theweblish.com/mcp/");
  assert.deepEqual(Object.keys(card.capabilities), ["tools"]);
  assert.equal(card.tools[0].name, "get_site_info");
});

test("MCP initializes, lists and executes its public tool", async () => {
  const call = async (id: number, method: string, params?: object) => postMcp(new Request("https://theweblish.com/mcp/", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  }));
  const initialized = await (await call(1, "initialize")).json();
  assert.equal(initialized.result.protocolVersion, "2025-06-18");
  const listed = await (await call(2, "tools/list")).json();
  assert.equal(listed.result.tools[0].name, "get_site_info");
  const executed = await (await call(3, "tools/call", { name: "get_site_info", arguments: {} })).json();
  assert.equal(executed.result.structuredContent.url, "https://theweblish.com");
  assert.deepEqual(executed.result.structuredContent.address, {
    streetAddress: "Azad Nagar, Sundarpada",
    addressLocality: "Bhubaneswar",
    addressRegion: "Odisha",
    postalCode: "751002",
    addressCountry: "IN",
  });
  assert.ok(executed.result.structuredContent.pages.some((page: { title: string }) => page.title === "Contact"));
});

test("MCP rejects cross-origin browser calls and unknown tools", async () => {
  const crossOrigin = await postMcp(new Request("https://theweblish.com/mcp/", {
    method: "POST", headers: { "content-type": "application/json", origin: "https://example.com" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  }));
  assert.equal(crossOrigin.status, 403);
  const unknown = await postMcp(new Request("https://theweblish.com/mcp/", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "delete_everything" } }),
  }));
  assert.equal((await unknown.json()).error.code, -32602);
});

test("Markdown and robots expose the requested machine-readable directions", async () => {
  const response = getMarkdown();
  assert.match(response.headers.get("content-type") || "", /^text\/markdown/);
  assert.match(await response.text(), /https:\/\/theweblish\.com\/contact\//);
  const policy = robots();
  assert.equal(policy.sitemap, "https://theweblish.com/sitemap.xml");
  assert.deepEqual(policy.rules && !Array.isArray(policy.rules) ? policy.rules.other : undefined, { "Content-Signal": "search=yes, ai-train=no" });
});

test("homepage negotiates Markdown without changing ordinary HTML requests", () => {
  const markdown = proxy(new NextRequest("https://theweblish.com/", { headers: { accept: "text/markdown" } }));
  assert.match(markdown.headers.get("x-middleware-rewrite") || "", /\/home\.md$/);
  const html = proxy(new NextRequest("https://theweblish.com/", { headers: { accept: "text/html" } }));
  assert.equal(html.headers.get("x-middleware-rewrite"), null);
});
