# HackNode MCP Server Integration (AI Agents & Registries)

HackNode provides a zero-install hosted **Model Context Protocol** endpoint (`JSON-RPC 2.0` over Streamable HTTP, protocol `2025-03-26`) at `https://hacknode.net/mcp`.

## Supported Tools
* `lookup_ip(ip, user_agent?)` — Full Geo, ASN, rDNS, Datacenter / Mobile CGNAT / Residential Proxy / VPN / Tor / Abuser flags, and 0–100 explainable risk score.
* `verify_ai_bot(ip, user_agent)` — Cross-checks whether a claimed AI crawler (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Bingbot`, etc.) is genuine or spoofed.
* `lookup_asn(asn)` — Inspects organization, domain, network classification (`isp`, `mobile`, `hosting`, `business`, `edu`), IPv4/IPv6 scale, and baseline risk.

## Quick Setup (Claude Code / Cursor / Windsurf)
```bash
# Claude Code CLI (no local binary required!)
claude mcp add --transport http hacknode https://hacknode.net/mcp
```

Or copy [`mcp.json`](./mcp.json) into `.cursor/mcp.json`.

## MCP Directory Manifests Included
* [`server.json`](./server.json) — Official Model Context Protocol Registry (`modelcontextprotocol/registry`) Streamable HTTP manifest (`net.hacknode/mcp`).
* [`glama.json`](./glama.json) — Glama MCP Directory metadata.

## Example Agent Prompts
* *"Inspect all suspicious IPs in `./access.log` with HackNode and generate an Nginx `deny` blocklist for scores >= 75 while skipping shared mobile CGNAT IPs."*
* *"Verify whether `73.15.22.9` with User-Agent `GPTBot/1.2` is a genuine OpenAI crawler or spoofed."*
* *"Look up `AS14061` and `AS21928` and compare their network types and fraud risk baselines."*
