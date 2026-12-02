package hacknode

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"
)

type LookupResult struct {
	IP       string `json:"ip"`
	Hostname string `json:"hostname,omitempty"`
	Geo      struct {
		Country   string  `json:"country"`
		Region    string  `json:"region"`
		City      string  `json:"city"`
		Postal    string  `json:"postal,omitempty"`
		Latitude  float64 `json:"latitude"`
		Longitude float64 `json:"longitude"`
		Timezone  string  `json:"timezone"`
	} `json:"geo"`
	Network struct {
		ASN      string `json:"asn"`
		ASNNum   uint32 `json:"asn_num"`
		Org      string `json:"org"`
		Domain   string `json:"domain,omitempty"`
		CIDR     string `json:"cidr,omitempty"`
		Type     string `json:"type"`
		Provider string `json:"provider,omitempty"`
	} `json:"network"`
	Flags struct {
		IsDatacenter       bool `json:"is_datacenter"`
		IsMobile           bool `json:"is_mobile"`
		IsProxy            bool `json:"is_proxy"`
		IsVPN              bool `json:"is_vpn"`
		IsTor              bool `json:"is_tor"`
		IsResidentialProxy bool `json:"is_residential_proxy"`
		IsAbuser           bool `json:"is_abuser"`
		IsAIBot            bool `json:"is_ai_bot"`
		IsSpoofedBot       bool `json:"is_spoofed_bot"`
	} `json:"flags"`
	Bot *struct {
		Name        string `json:"name"`
		Owner       string `json:"owner"`
		Category    string `json:"category"`
		Verified    bool   `json:"verified"`
		ClaimedName string `json:"claimed_name,omitempty"`
	} `json:"bot,omitempty"`
	Risk struct {
		Score          int      `json:"score"`
		Level          string   `json:"level"`
		Recommendation string   `json:"recommendation"`
		Reasons        []string `json:"reasons"`
	} `json:"risk"`
}

type AIBotDetail struct {
	ID               string   `json:"id"`
	Slug             string   `json:"slug"`
	Name             string   `json:"name"`
	Owner            string   `json:"owner"`
	Category         string   `json:"category"`
	RobotsToken      string   `json:"robots_token"`
	VerificationMode string   `json:"verification_mode"`
	IPv4Prefixes     []string `json:"ipv4_prefixes"`
	IPv6Prefixes     []string `json:"ipv6_prefixes"`
	TotalIPv4        uint64   `json:"total_ipv4"`
	DBVersion        string   `json:"db_version"`
}

type CountrySummary struct {
	Country           string            `json:"country"`
	TotalASNs         int               `json:"total_asns"`
	TotalIPv4         uint64            `json:"total_ipv4"`
	TotalIPv6Prefixes uint64            `json:"total_ipv6_prefixes"`
	AvgRiskBaseline   int               `json:"avg_risk_baseline"`
	TypeCounts        map[string]int    `json:"type_counts"`
	TypeIPv4          map[string]uint64 `json:"type_ipv4"`
	DBVersion         string            `json:"db_version"`
}

type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

func NewClient(apiKey string) *Client {
	return &Client{
		APIKey:     apiKey,
		BaseURL:    "https://hacknode.net",
		HTTPClient: &http.Client{Timeout: 3 * time.Second},
	}
}

func (c *Client) getJSON(ctx context.Context, path string, out any) error {
	base := strings.TrimRight(c.BaseURL, "/")
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, base+path, nil)
	if err != nil {
		return err
	}
	if c.APIKey != "" {
		req.Header.Set("Authorization", "Bearer "+c.APIKey)
	}
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("hacknode: unexpected HTTP %d", resp.StatusCode)
	}
	return json.NewDecoder(resp.Body).Decode(out)
}

func (c *Client) Lookup(ctx context.Context, ip, userAgent string) (*LookupResult, error) {
	p := "/v1/lookup/" + url.PathEscape(ip)
	if userAgent != "" {
		p += "?ua=" + url.QueryEscape(userAgent)
	}
	var out LookupResult
	if err := c.getJSON(ctx, p, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (c *Client) BulkLookup(ctx context.Context, ips []string, userAgent string) ([]LookupResult, error) {
	body, _ := json.Marshal(map[string]any{"ips": ips, "user_agent": userAgent})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, strings.TrimRight(c.BaseURL, "/")+"/v1/bulk", bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	if c.APIKey != "" {
		req.Header.Set("Authorization", "Bearer "+c.APIKey)
	}
	resp, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("hacknode bulk: unexpected HTTP %d", resp.StatusCode)
	}
	var wrapper struct {
		Results []LookupResult `json:"results"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&wrapper); err != nil {
		return nil, err
	}
	return wrapper.Results, nil
}

func (c *Client) LookupAIBot(ctx context.Context, slug string) (*AIBotDetail, error) {
	var out AIBotDetail
	if err := c.getJSON(ctx, "/v1/ai-bots/"+url.PathEscape(slug), &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (c *Client) LookupCountry(ctx context.Context, countryCode string) (*CountrySummary, error) {
	var out CountrySummary
	if err := c.getJSON(ctx, "/v1/countries/"+url.PathEscape(strings.ToUpper(countryCode)), &out); err != nil {
		return nil, err
	}
	return &out, nil
}

// GuardMiddleware blocks spoofed AI bots and requests at or above minBlockScore (fail-open on network errors).
func (c *Client) GuardMiddleware(minBlockScore int, next http.Handler) http.Handler {
	if minBlockScore <= 0 {
		minBlockScore = 75
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip := r.Header.Get("CF-Connecting-IP")
		if ip == "" {
			host, _, err := net.SplitHostPort(r.RemoteAddr)
			if err == nil {
				ip = host
			} else {
				ip = r.RemoteAddr
			}
		}
		res, err := c.Lookup(r.Context(), ip, r.UserAgent())
		if err == nil && (res.Flags.IsSpoofedBot || res.Risk.Score >= minBlockScore) {
			http.Error(w, "Forbidden by HackNode Risk Guard", http.StatusForbidden)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func VerifyWebhookSignature(rawBody []byte, sigHeader, secret string) bool {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write(rawBody)
	expected := "sha256=" + hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(sigHeader), []byte(expected))
}
