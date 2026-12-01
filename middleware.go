package main

import (
	"crypto/subtle"
	"net/http"
	"os"
	"strings"
)

func adminAuth(next http.Handler) http.Handler {
	token := os.Getenv("ADMIN_TOKEN")

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reqtok := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")

		if token == "" || subtle.ConstantTimeCompare([]byte(reqtok), []byte(token)) != 1 {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}
