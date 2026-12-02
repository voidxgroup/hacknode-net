# HackNode Go SDK

Pure standard-library Go client (`net/http`), fail-open HTTP guard middleware, and HMAC-SHA256 webhook signature verifier.

## Install

```bash
go get github.com/voidxgroup/hacknode-net/sdks/go
```

## Quick Example

```go
client := hacknode.NewClient(os.Getenv("HACKNODE_API_KEY"))
res, err := client.Lookup(ctx, "20.171.207.12", "GPTBot/1.2")
if err == nil && (res.Flags.IsSpoofedBot || res.Risk.Recommendation == "block") {
    // Reject request
}
```
