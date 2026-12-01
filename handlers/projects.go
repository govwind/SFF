package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"ssf/util"
	"strings"

	"ssf/database"
	"ssf/models"

	"github.com/go-chi/chi/v5"
)

func GetProjects(w http.ResponseWriter, r *http.Request) {
	var projects []models.Project

	if err := database.DB.Preload("Flags").Find(&projects).Error; err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}

	util.WriteJSON(w, http.StatusOK, projects)
}
func DeleteProject(w http.ResponseWriter, r *http.Request) {
	res := database.DB.Delete(&models.Project{}, util.ParseUint(chi.URLParam(r, "projectID")))
	if res.Error != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}
	if res.RowsAffected == 0 {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
func AddProject(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name string `json:"name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		http.Error(w, "name required", http.StatusBadRequest)
		return
	}

	key := make([]byte, 8)
	if _, err := rand.Read(key); err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}

	p := models.Project{Name: body.Name, Key: "ssfp_" + hex.EncodeToString(key)}
	if err := database.DB.Create(&p).Error; err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}
	util.WriteJSON(w, http.StatusCreated, p)
}
