export interface Env {
  HACKNODE_API_KEY: string;
}

const CLAIMED_BOT_RE = /(gptbot|oai-searchbot|chatgpt-user|claudebot|perplexitybot|applebot|google-extended)/i;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const ua = request.headers.get("User-Agent") || "";
    const url = new URL(request.url);

    const isSensitiveRoute =
      url.pathname.startsWith("/api/auth") ||
      url.pathname.startsWith("/signup") ||
      url.pathname.startsWith("/login");
    const claimsBot = CLAIMED_BOT_RE.test(ua);

    if (ip && (claimsBot || isSensitiveRoute)) {
      const apiUrl = `https://hacknode.net/v1/lookup/${encodeURIComponent(ip)}?ua=${encodeURIComponent(ua)}`;
      try {
        // Cloudflare's cf.cacheTtl caches clean verdicts at the local PoP for 10 minutes
        const check = await fetch(apiUrl, {
          headers: { Authorization: `Bearer ${env.HACKNODE_API_KEY}` },
          cf: { cacheTtl: 600, cacheEverything: true },
        } as RequestInit);

        if (check.ok) {
          const report = (await check.json()) as {
            flags?: { is_spoofed_bot?: boolean };
            risk?: { score?: number; recommendation?: string };
          };
          if (report.flags?.is_spoofed_bot || (isSensitiveRoute && (report.risk?.score ?? 0) >= 75)) {
            console.log(
              JSON.stringify({
                event: "hacknode_blocked",
                ip,
                path: url.pathname,
                spoofed_bot: Boolean(report.flags?.is_spoofed_bot),
                risk_score: report.risk?.score ?? 0,
              })
            );
            return new Response("Forbidden by HackNode Edge Guard", { status: 403 });
          }
        }
      } catch (err) {
        console.error(JSON.stringify({ event: "hacknode_lookup_error", message: String(err) }));
      }
    }

    return fetch(request);
  },
};
