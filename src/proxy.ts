import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const accept = request.headers.get("accept") || "";
  if (/(?:^|,)\s*text\/markdown(?:\s*;[^,]*)?(?:,|$)/i.test(accept) && !/text\/markdown\s*;\s*q=0(?:\.0+)?(?:,|$)/i.test(accept)) {
    return NextResponse.rewrite(new URL("/home.md", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: "/" };
