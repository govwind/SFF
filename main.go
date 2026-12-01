package main

import (
	"log"
	"net/http"
	"ssf/database"
)

func main() {
	database.Init()
	log.Println("listening on :3000")
	log.Fatal(http.ListenAndServe(":3000", newRouter()))
}
