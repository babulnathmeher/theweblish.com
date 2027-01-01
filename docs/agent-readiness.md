# Agent-facing site surfaces

Implemented for `https://theweblish.com`:

- Homepage JSON-LD graph: `Organization`, `WebSite`, `WebPage`, and a service `ItemList`. The business phone is exposed as a `ContactPoint` and a footer `tel:` link. `sameAs` includes the LinkedIn company profile that identifies `theweblish.com` and a directory listing with the same site and phone.
- The Organization `PostalAddress` uses Azad Nagar, Sundarpada, Bhubaneswar, Odisha 751002, India. The street and postcode are published by The Weblish at `https://theweblish.in/`; the city, region, and postcode match its LinkedIn company profile. Confirm this operating address with the business before treating it as a registered-office address.
- `/.well-known/mcp/server-card.json`: draft SEP-1649 discovery card for the read-only `/mcp/` JSON-RPC endpoint. The endpoint supports `initialize`, `ping`, `tools/list`, and `tools/call` for `get_site_info`. It does not accept enquiries or expose private records.
- WebMCP: the public site layout registers `get_the_weblish_site_info` on browsers exposing `document.modelContext` or the earlier `navigator.modelContext` API. It returns fixed public site information and performs no mutation.
- `/llms.txt`: key public pages and contact summary.
- `Accept: text/markdown` on `/`: proxy rewrite to `/home.md`, with `text/markdown` and `Vary: Accept`. This is a concise homepage representation, not a Markdown export of every page.
- `/robots.txt`: production sitemap link and `Content-Signal: search=yes, ai-train=no`. Staging continues to disallow all crawling.
- `/terms/`: linked from the shared footer and homepage. It is a publication notice because approved terms text has not been supplied. It is marked `noindex`.

## Verification and limits

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npx next build --webpack`. Check the deployed responses again after release, including JSON-LD validation, `Accept` negotiation, MCP initialization, and `robots.txt`.

The site's existing `noindex` metadata remains on pages awaiting content approval. The sitemap continues to list published database content and can return an empty URL set if none is published. The server card format is based on the SEP-1649 draft and may need changes as the standard matures. WebMCP registration requires a supporting browser and has not been verified in a live browser here. The business owner still needs to provide and approve actual terms before `/terms/` can serve an agreement.
