# HackNode Python SDK

Zero-dependency Python 3.9+ client (`urllib` + `hmac`) ready for FastAPI, Django, Flask, or log-analysis notebooks.

## Usage

```python
from hacknode import HackNodeClient

client = HackNodeClient(api_key="hn_live_your_api_key")
res = client.lookup("20.171.207.12", user_agent="GPTBot/1.2")

print(res["risk"]["score"], res["risk"]["recommendation"])
if res["flags"]["is_spoofed_bot"]:
    raise PermissionError("Spoofed AI bot blocked")
```
