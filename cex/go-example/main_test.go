package main

import (
	"net/http"
	"testing"
)

func TestRPCClientDisablesRedirects(t *testing.T) {
	if got := rpcHTTPClient.CheckRedirect(nil, nil); got != http.ErrUseLastResponse {
		t.Fatalf("redirect policy returned %v, want http.ErrUseLastResponse", got)
	}
}
