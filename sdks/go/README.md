# HackNode Go SDK (`github.com/voidxgroup/hacknode-net/sdks/go`)

Zero-dependency Go 1.25+ client (`net/http`), fail-open HTTP risk guard middleware, and HMAC-SHA256 webhook signature verifier for [hacknode.net](https://hacknode.net).

## Install

```bash
go get github.com/voidxgroup/hacknode-net/sdks/go@latest
```

## Quick Start

```go
package main

import (
	"context"
	"fmt"
	"os"

	hacknode "github.com/voidxgroup/hacknode-net/sdks/go"
)

func main() {
	client := hacknode.NewClient(os.Getenv("HACKNODE_API_KEY"))
	res, err := client.Lookup(context.Background(), "20.171.207.12", "GPTBot/1.2")
	if err == nil {
		fmt.Println(res.Risk.Score, res.Risk.Recommendation, res.Flags.IsMobile, res.Flags.IsResidentialProxy)
	}
}
```
