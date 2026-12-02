# HackNode MCP Server Integration (AI Agents)

HackNode provides a hosted **Model Context Protocol** endpoint (`JSON-RPC 2.0` over Streamable HTTP, protocol `2025-03-26`) at `https://hacknode.net/mcp`.

## Supported Tools
* `lookup_ip(ip, user_agent?)` — Full Geo, ASN, rDNS, Proxy/VPN/Tor/Abuser flags, and 0–100 risk score.
* `verify_ai_bot(ip, user_agent)` — Cross-checks whether a claimed AI crawler is genuine or spoofed.
* `lookup_asn(asn)` — Inspects organization, domain, network classification, IPv4/IPv6 scale, and baseline risk.

## Example Agent Prompts
* *"Inspect all suspicious IPs in `./access.log` with HackNode and generate an Nginx `deny` blocklist for scores >= 75."*
* *"Verify whether `73.15.22.9` with User-Agent `GPTBot/1.2` is a genuine OpenAI crawler or spoofed."*
* *"Look up `AS14061` and `AS9009` and compare their network types and fraud risk baselines."*
