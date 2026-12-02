# HackNode — IP 风险、代理识别与 AI 爬虫核验开源生态库

[![CI](https://github.com/voidxgroup/hacknode-net/actions/workflows/ci.yml/badge.svg)](https://github.com/voidxgroup/hacknode-net/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@hacknode/sdk?color=cb3837&logo=npm)](https://www.npmjs.com/package/@hacknode/sdk)
[![PyPI](https://img.shields.io/pypi/v/hacknode?color=3775a9&logo=pypi&logoColor=white)](https://pypi.org/project/hacknode/)
[![Go Reference](https://pkg.go.dev/badge/github.com/voidxgroup/hacknode-net/sdks/go.svg)](https://pkg.go.dev/github.com/voidxgroup/hacknode-net/sdks/go)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP-io.github.voidxgroup%2Fhacknode-8b5cf6)](https://registry.modelcontextprotocol.io)

[**English**](./README.md) | [**简体中文**](./README.zh-CN.md) | [**在线检测**](https://hacknode.net) | [**完整开发文档**](https://hacknode.net/docs) | [**社区讨论区 (Discussions)**](https://github.com/voidxgroup/hacknode-net/discussions)

本仓库是 **[hacknode.net](https://hacknode.net)** 官方开源生态与社区中心，提供零依赖多语言 SDK、Cloudflare Worker / Next.js 边缘防刷与防伪造爬虫中间件、Nginx/Caddy 规则自动同步脚本、终端日志分析工具、OpenAPI 3.1 规范以及 **IP 误报申诉 / 新型 AI 爬虫线索共建通道**。

---

## 1 秒终端体验（无需注册）

```bash
# 1) 检测当前本机公网 IP 风险与网络归属
curl hacknode.net

# 2) 检测任意 IPv4 或 IPv6 地址
curl hacknode.net/20.171.207.12
curl hacknode.net/2606:4700:4700::1111

# 3) 交叉核验自称 GPTBot 的请求是否为官方正版 IP（识破伪造 UA 采集器）
curl -s "https://hacknode.net/v1/lookup/73.15.22.9?ua=GPTBot/1.2"
```

---

## 目录导航

| 目录 | 说明 |
| :--- | :--- |
| [`sdks/typescript`](./sdks/typescript) | 零依赖 TypeScript 5.9+ / JS 客户端（支持 Node.js 20+、Cloudflare Workers、Vercel Edge、Bun） |
| [`sdks/python`](./sdks/python) | 零依赖 Python 3.11+ 客户端与 Webhook 验签工具（适配 FastAPI / Django / 数据脚本） |
| [`sdks/go`](./sdks/go) | 纯标准库 Go 1.25+ 客户端、`net/http` 拦截中间件与 Webhook 签名校验 |
| [`integrations/cloudflare-worker`](./integrations/cloudflare-worker) | Cloudflare Worker 边缘防伪造 AI 爬虫与高危 IP 拦截模板（内置边缘缓存省配额） |
| [`integrations/nextjs-middleware`](./integrations/nextjs-middleware) | Next.js `middleware.ts` 注册登录防薅羊毛 + 官方 AI 搜索爬虫放行模板 |
| [`integrations/nginx-auto-sync`](./integrations/nginx-auto-sync) | Linux 运维定时同步 `/v1/ai-bots/rules?format=nginx` 脚本（带 `nginx -t` 安全校验回滚） |
| [`integrations/caddy`](./integrations/caddy) | Caddyfile 拦截大模型训练爬虫配置示例 |
| [`integrations/mcp`](./integrations/mcp) | Cursor / Claude Desktop / Windsurf 一键接入远程 MCP Server（`https://hacknode.net/mcp`） |
| [`cli/hn`](./cli/hn) | 轻量命令行脚本：支持 `hn 1.1.1.1` 及 `cat access.log \| hn bulk` 批量提取分析服务器日志 |
| [`openapi/openapi.json`](./openapi/openapi.json) | 标准 OpenAPI 3.1 规范文件（可直接导入 Apifox、Postman、Bruno） |

---

## 社区共建与反馈通道

* **IP / ASN 误报申诉（False Positive）**：如果您的企业专线、家庭宽带或业务服务器 IP 被上游威胁源误标，请直接提交 [IP 误报申诉单](https://github.com/voidxgroup/hacknode-net/issues/new?template=false-positive.yml)，核实后将在下一轮每日编译中修正。
* **提交新发现的 AI 爬虫**：遇到了新的大模型采集器 `User-Agent` 或厂商新公布的 CIDR 列表？欢迎提交 [新型 AI 爬虫线索](https://github.com/voidxgroup/hacknode-net/issues/new?template=new-ai-crawler.yml)。
* **技术交流与功能投票**：欢迎前往 [GitHub Discussions 社区讨论区](https://github.com/voidxgroup/hacknode-net/discussions) 提问、分享风控规则或为新功能投票。
* **免费获取 API Key（含 50,000 次/月免费额度）**：[https://hacknode.net/dashboard](https://hacknode.net/dashboard)

---

## 开源协议

本仓库内所有 SDK、脚本与集成模板均采用 [MIT License](./LICENSE) 开源协议，可自由修改并用于个人或商业项目。
