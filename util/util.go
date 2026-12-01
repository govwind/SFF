package util

import (
	"encoding/json"
	"net/http"
	"strconv"
)

func ParseUint(s string) uint {
	n, _ := strconv.ParseUint(s, 10, 32)
	return uint(n)
}
func WriteJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func RedisFlagKey(projectKey, flagKey string) string {
	return projectKey + ":" + flagKey
}
