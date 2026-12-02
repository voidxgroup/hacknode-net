# Caddy AI Crawler Access Policy

Generate an up-to-date Caddy matcher directly from HackNode:

```bash
# Block model-training crawlers only (recommended: preserves AI Search citations)
curl -fsSL "https://hacknode.net/v1/ai-bots/rules?format=caddy&preset=training"

# Block all tracked AI crawlers
curl -fsSL "https://hacknode.net/v1/ai-bots/rules?format=caddy&preset=all"
```
