import { NextRequest, NextResponse } from "next/server";

const SENSITIVE_PATHS = ["/api/auth", "/api/signup", "/api/checkout"];
const AI_BOT_REGEX = /(gptbot|oai-searchbot|chatgpt-user|claudebot|perplexitybot|applebot|google-extended)/i;

export async function middleware(req: NextRequest) {
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "";
  if (!ip) return NextResponse.next();

  const ua = req.headers.get("user-agent") || "";
  const isSensitive = SENSITIVE_PATHS.some((p) => req.nextUrl.pathname.startsWith(p));
  const claimsAIBot = AI_BOT_REGEX.test(ua);

  // Only inspect sensitive routes or requests claiming to be official AI crawlers
  if (!isSensitive && !claimsAIBot) {
    return NextResponse.next();
  }

  try {
    const res = await fetch(
      `https://hacknode.net/v1/lookup/${encodeURIComponent(ip)}?ua=${encodeURIComponent(ua)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.HACKNODE_API_KEY || ""}`,
        },
        next: { revalidate: 300 },
      }
    );

    if (res.ok) {
      const data = await res.json();
      if (data.flags?.is_spoofed_bot) {
        return NextResponse.json(
          { error: "Spoofed AI crawler blocked" },
          { status: 403 }
        );
      }
      if (isSensitive && data.risk?.score >= 75) {
        return NextResponse.json(
          { error: "High-risk proxy/Tor/abuse IP blocked" },
          { status: 403 }
        );
      }
    }
  } catch {
    // Fail-open if network times out so legitimate users are never blocked
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
