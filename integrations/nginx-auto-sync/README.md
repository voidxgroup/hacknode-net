# Nginx Daily AI Crawler Rule Sync

Automatically pulls the latest `map $http_user_agent $block_ai_bot` snippet from HackNode, validates syntax via `nginx -t`, and reloads Nginx with zero downtime.

## Setup

1. Add `if ($block_ai_bot) { return 403; }` inside your `server {}` block.
2. Run daily via root crontab:

```cron
15 3 * * * PRESET=training /usr/local/bin/sync-ai-bots.sh >> /var/log/hacknode-sync.log 2>&1
```

* `PRESET=training` (default): blocks LLM model-training scrapers (`GPTBot`, `ClaudeBot`, `CCBot`, `Bytespider`, `Google-Extended`) while **keeping AI search crawlers (`OAI-SearchBot`, `PerplexityBot`) allowed** for citations.
* `PRESET=all`: blocks all tracked AI crawlers.
