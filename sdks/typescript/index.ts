export interface LookupResult {
  ip: string;
  hostname?: string;
  geo: {
    country: string;
    region: string;
    city: string;
    postal?: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  network: {
    asn: string;
    asn_num: number;
    org: string;
    domain?: string;
    cidr?: string;
    type: string;
    provider?: string;
  };
  flags: {
    is_datacenter: boolean;
    is_mobile?: boolean;
    is_proxy: boolean;
    is_vpn: boolean;
    is_tor: boolean;
    is_residential_proxy?: boolean;
    is_abuser: boolean;
    is_ai_bot: boolean;
    is_spoofed_bot: boolean;
    is_bogon?: boolean;
  };
  bot?: {
    name: string;
    owner: string;
    category: string;
    verified: boolean;
    claimed_name?: string;
  };
  risk: {
    score: number;
    level: "low" | "medium" | "high" | string;
    recommendation: "allow" | "challenge" | "block" | string;
    reasons: string[];
  };
  meta: {
    latency_ms: number;
    db_version: string;
  };
}

export interface AIBotDetail {
  id: string;
  slug: string;
  name: string;
  owner: string;
  category: string;
  description: string;
  user_agent_tokens: string[];
  robots_token: string;
  official_ip_url?: string;
  docs_url: string;
  has_official_ips: boolean;
  verification_mode: string;
  prefix_count?: number;
  ipv4_prefixes: string[];
  ipv6_prefixes: string[];
  total_ipv4: number;
  db_version: string;
}

export interface CountrySummary {
  country: string;
  total_asns: number;
  total_ipv4: number;
  total_ipv6_prefixes: number;
  avg_risk_baseline: number;
  type_counts: Record<string, number>;
  type_ipv4: Record<string, number>;
  top_asns: Array<{
    asn: number | string;
    org_name: string;
    domain?: string;
    country: string;
    network_type: string;
    ipv4_count: number;
    ipv6_prefix_count: number;
    risk_baseline: number;
  }>;
  db_version: string;
}

export interface HackNodeOptions {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
  cacheTtlMs?: number;
}

export class HackNodeClient {
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly cacheTtlMs: number;
  private readonly cache = new Map<string, { expires: number; val: LookupResult }>();

  constructor(opts: HackNodeOptions = {}) {
    this.apiKey = opts.apiKey;
    this.baseUrl = (opts.baseUrl || "https://hacknode.net").replace(/\/+$/, "");
    this.timeoutMs = opts.timeoutMs ?? 3000;
    this.cacheTtlMs = opts.cacheTtlMs ?? 0;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = { Accept: "application/json" };
    if (this.apiKey) h["Authorization"] = `Bearer ${this.apiKey}`;
    return h;
  }

  async lookup(ip: string, userAgent?: string): Promise<LookupResult> {
    const cacheKey = `${ip}|${userAgent || ""}`;
    if (this.cacheTtlMs > 0) {
      const hit = this.cache.get(cacheKey);
      if (hit && Date.now() < hit.expires) return hit.val;
    }

    const q = userAgent ? `?ua=${encodeURIComponent(userAgent)}` : "";
    const res = await fetch(`${this.baseUrl}/v1/lookup/${encodeURIComponent(ip)}${q}`, {
      headers: this.headers(),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`HackNode API ${res.status}: ${body}`);
    }
    const data = (await res.json()) as LookupResult;
    if (this.cacheTtlMs > 0) {
      if (this.cache.size > 4096) this.cache.clear();
      this.cache.set(cacheKey, { expires: Date.now() + this.cacheTtlMs, val: data });
    }
    return data;
  }

  async bulkLookup(ips: string[], userAgent?: string): Promise<LookupResult[]> {
    const res = await fetch(`${this.baseUrl}/v1/bulk`, {
      method: "POST",
      headers: { ...this.headers(), "Content-Type": "application/json" },
      body: JSON.stringify({ ips, user_agent: userAgent || "" }),
      signal: AbortSignal.timeout(this.timeoutMs * 2),
    });
    if (!res.ok) {
      throw new Error(`HackNode Bulk API ${res.status}`);
    }
    const data = (await res.json()) as { results: LookupResult[] };
    return data.results || [];
  }

  async lookupAIBot(slug: string): Promise<AIBotDetail> {
    const res = await fetch(`${this.baseUrl}/v1/ai-bots/${encodeURIComponent(slug)}`, {
      headers: this.headers(),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      throw new Error(`HackNode AI Bot API ${res.status}`);
    }
    return (await res.json()) as AIBotDetail;
  }

  async lookupCountry(countryCode: string, limit = 50): Promise<CountrySummary> {
    const res = await fetch(
      `${this.baseUrl}/v1/countries/${encodeURIComponent(countryCode.toUpperCase())}?limit=${limit}`,
      {
        headers: this.headers(),
        signal: AbortSignal.timeout(this.timeoutMs),
      }
    );
    if (!res.ok) {
      throw new Error(`HackNode Country API ${res.status}`);
    }
    return (await res.json()) as CountrySummary;
  }
}

/**
 * Web Crypto HMAC-SHA256 verifier compatible with Cloudflare Workers, Edge Runtime & Node 20+.
 */
export async function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string
): Promise<boolean> {
  if (!signatureHeader.startsWith("sha256=")) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  const hex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const expected = `sha256=${hex}`;
  if (expected.length !== signatureHeader.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signatureHeader.charCodeAt(i);
  }
  return diff === 0;
}
