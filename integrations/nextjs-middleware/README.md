# Next.js Anti-Fraud & Anti-Spoof Middleware

Drop `middleware.ts` into your Next.js App Router project (`src/middleware.ts`) and set `HACKNODE_API_KEY` in `.env.local`.

## What It Protects
1. **Blocks fake scrapers** pretending to be `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, or `PerplexityBot` (`flags.is_spoofed_bot === true`), while allowing genuine AI search crawlers through.
2. **Protects signup, login, and checkout APIs** (`/api/auth`, `/api/signup`, `/api/checkout`) from Tor exits, abusive scanners, and high-risk proxies (`risk.score >= 75`).
3. **Caches responses for 5 minutes** (`revalidate: 300`) and fails open on transient timeouts.
