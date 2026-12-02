# Cloudflare Worker Anti-Spoof & Fraud Guard

Protects any Cloudflare-proxied domain from **spoofed AI crawlers** (`GPTBot` / `ClaudeBot` / `PerplexityBot` from residential or rogue VPS IPs) and **high-risk signup/login abuse** (`risk.score >= 75`), while caching verdicts at Cloudflare's local edge PoP (`cacheTtl: 600`) to conserve API quota.

## Deploy

```bash
npx wrangler secret put HACKNODE_API_KEY
npx wrangler deploy
```
