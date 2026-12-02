"""Zero-dependency Python 3.11+ client for HackNode (https://hacknode.net)."""

from __future__ import annotations

import hashlib
import hmac
import json
import urllib.parse
import urllib.request
from typing import Any


class HackNodeClient:
    def __init__(
        self,
        api_key: str | None = None,
        base_url: str = "https://hacknode.net",
        timeout: float = 3.0,
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _headers(self) -> dict[str, str]:
        headers = {"Accept": "application/json", "User-Agent": "hacknode-python/1.1"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    def lookup(self, ip: str, user_agent: str = "") -> dict[str, Any]:
        path = urllib.parse.quote(ip, safe=":")
        url = f"{self.base_url}/v1/lookup/{path}"
        if user_agent:
            url += "?" + urllib.parse.urlencode({"ua": user_agent})
        req = urllib.request.Request(url, headers=self._headers(), method="GET")
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def bulk_lookup(self, ips: list[str], user_agent: str = "") -> list[dict[str, Any]]:
        payload = json.dumps({"ips": ips, "user_agent": user_agent}).encode("utf-8")
        headers = {**self._headers(), "Content-Type": "application/json"}
        req = urllib.request.Request(
            f"{self.base_url}/v1/bulk", data=payload, headers=headers, method="POST"
        )
        with urllib.request.urlopen(req, timeout=self.timeout * 2) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("results", [])

    def lookup_ai_bot(self, slug: str) -> dict[str, Any]:
        url = f"{self.base_url}/v1/ai-bots/{urllib.parse.quote(slug)}"
        req = urllib.request.Request(url, headers=self._headers(), method="GET")
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def lookup_country(self, country_code: str, limit: int = 50) -> dict[str, Any]:
        cc = urllib.parse.quote(country_code.upper())
        url = f"{self.base_url}/v1/countries/{cc}?limit={int(limit)}"
        req = urllib.request.Request(url, headers=self._headers(), method="GET")
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))


def verify_webhook_signature(raw_body: bytes, sig_header: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig_header, expected)
