// handlers/flags.go
package handlers

import (
	"encoding/json"
	"net/http"
	"ssf/database"
	"ssf/models"
	"ssf/util"
	"strings"

	"github.com/go-chi/chi/v5"
)

func GetFlags(w http.ResponseWriter, r *http.Request) {
	pid := util.ParseUint(chi.URLParam(r, "projectID"))

	var flags []models.Flag
	if err := database.DB.Where("project_id = ?", pid).Find(&flags).Error; err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}
	util.WriteJSON(w, http.StatusOK, flags)
}

func AddFlag(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name  string `json:"name"`
		Value bool   `json:"value"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		http.Error(w, "name required", http.StatusBadRequest)
		return
	}

	pid := util.ParseUint(chi.URLParam(r, "projectID"))

	var count int64
	database.DB.Model(&models.Project{}).Where("id = ?", pid).Count(&count)
	if count == 0 {
		http.Error(w, "project not found", http.StatusNotFound)
		return
	}

	f := models.Flag{
		ProjectID: pid,
		Name:      body.Name,
		Key:       strings.ReplaceAll(strings.ToLower(strings.TrimSpace(body.Name)), " ", "-"),
		Value:     body.Value,
	}
	if err := database.DB.Create(&f).Error; err != nil {
		http.Error(w, "flag already exists", http.StatusConflict)
		return
	}
	addFlagRedis(r, f)
	util.WriteJSON(w, http.StatusCreated, f)
}

func EditFlag(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Value *bool `json:"value"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.Value == nil {
		http.Error(w, "value required", http.StatusBadRequest)
		return
	}

	pid := util.ParseUint(chi.URLParam(r, "projectID"))
	fid := util.ParseUint(chi.URLParam(r, "flagID"))

	var flag models.Flag
	if err := database.DB.Where("id = ? AND project_id = ?", fid, pid).First(&flag).Error; err != nil {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	if err := database.DB.Model(&flag).Update("value", *body.Value).Error; err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}

	var project models.Project
	if err := database.DB.Select("key").First(&project, pid).Error; err != nil {
		http.Error(w, "failed to retrieve project", http.StatusInternalServerError)
		return
	}

	removeFlagRedis(r, util.RedisFlagKey(project.Key, flag.Key))
	addFlagRedis(r, flag)
	util.WriteJSON(w, http.StatusOK, flag)
}

func DeleteFlag(w http.ResponseWriter, r *http.Request) {
	pid := util.ParseUint(chi.URLParam(r, "projectID"))
	fid := util.ParseUint(chi.URLParam(r, "flagID"))

	var flag models.Flag
	if err := database.DB.Where("id = ? AND project_id = ?", fid, pid).
		First(&flag).Error; err != nil {
		http.Error(w, "flag not found", http.StatusNotFound)
		return
	}

	if err := database.DB.Delete(&flag).Error; err != nil {
		http.Error(w, "failed to delete flag", http.StatusInternalServerError)
		return
	}

	var project models.Project
	if err := database.DB.Select("key").First(&project, pid).Error; err != nil {
		http.Error(w, "failed to retrieve project", http.StatusInternalServerError)
		return
	}

	removeFlagRedis(r, util.RedisFlagKey(project.Key, flag.Key))

	w.WriteHeader(http.StatusNoContent)
}

func removeFlagRedis(r *http.Request, redisKey string) {
	database.RDB.Del(r.Context(), redisKey)
}

func addFlagRedis(r *http.Request, flag models.Flag) {
	var p models.Project
	if err := database.DB.Select("key").First(&p, flag.ProjectID).Error; err != nil {
		return
	}
	database.RDB.Set(r.Context(), util.RedisFlagKey(p.Key, flag.Key), flag.Value, 0)
}
