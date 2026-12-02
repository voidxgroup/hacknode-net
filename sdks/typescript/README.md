# HackNode TypeScript / Edge SDK

Zero-dependency universal client using standard `fetch` and Web Crypto (`crypto.subtle`) — works identically on **Node.js 18+**, **Cloudflare Workers**, **Vercel Edge**, **Bun**, and **Deno**.

## Usage

```ts
import { HackNodeClient } from "./index";

const hn = new HackNodeClient({
  apiKey: process.env.HACKNODE_API_KEY, // Get a free key at https://hacknode.net/dashboard
  cacheTtlMs: 60_000,                   // Optional 60s in-memory TTL cache
});

const report = await hn.lookup("20.171.207.12", "GPTBot/1.2");
if (report.flags.is_spoofed_bot || report.risk.recommendation === "block") {
  console.log("Blocked:", report.risk.reasons);
}
```
