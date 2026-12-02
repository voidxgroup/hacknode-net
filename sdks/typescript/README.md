# `@hacknode/sdk` — IP Risk, Proxy & AI Crawler Intelligence

Zero-dependency TypeScript / JavaScript SDK using standard `fetch` and Web Crypto (`crypto.subtle`) — runs identically on **Node.js 20+**, **Cloudflare Workers**, **Vercel Edge**, **Bun**, and **Deno**.

## Install

```bash
npm install @hacknode/sdk
```

## Quick Start

```ts
import { HackNodeClient, verifyWebhookSignature } from "@hacknode/sdk";

const hn = new HackNodeClient({
  apiKey: process.env.HACKNODE_API_KEY, // Free 50,000 req/mo key at https://hacknode.net/dashboard
  cacheTtlMs: 60_000,                   // Optional 60s in-memory TTL cache
});

const report = await hn.lookup("20.171.207.12", "GPTBot/1.2");
if (report.flags.is_spoofed_bot || report.risk.recommendation === "block") {
  console.log("Blocked:", report.risk.reasons);
}

// Fetch live official CIDRs for an AI crawler or national ASN summary
const gptbot = await hn.lookupAIBot("gptbot");
const us = await hn.lookupCountry("US");
```

* **Live API & Docs**: [https://hacknode.net/docs](https://hacknode.net/docs)
* **MCP Server**: `https://hacknode.net/mcp`
