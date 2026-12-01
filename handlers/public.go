package handlers

import (
	"net/http"
	"ssf/database"
	"ssf/models"
	"ssf/util"

	"github.com/go-chi/chi/v5"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

func GetPublicFlag(w http.ResponseWriter, r *http.Request) {

	projectKey := chi.URLParam(r, "projectKey")
	flagKey := chi.URLParam(r, "flagKey")
	redisKey := util.RedisFlagKey(projectKey, flagKey)
	value, err := database.RDB.Get(r.Context(), redisKey).Bool()

	if err == nil {
		util.WriteJSON(w, http.StatusOK, map[string]bool{
			"value": value,
		})
		return
	}

	// redis error other than query miss
	if err != redis.Nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}

	// query miss, fetch from disk
	var flag models.Flag

	err = database.DB.
		Joins("JOIN projects ON projects.id = flags.project_id").
		Where("projects.key = ? AND flags.key = ?", projectKey, flagKey).
		First(&flag).Error

	if err == gorm.ErrRecordNotFound {
		http.Error(w, "flag not found", http.StatusNotFound)
		return
	}

	if err != nil {
		http.Error(w, "server error", http.StatusInternalServerError)
		return
	}

	// store in Redis
	database.RDB.Set(r.Context(), redisKey, flag.Value, 0).Err()

	util.WriteJSON(w, http.StatusOK, map[string]bool{
		"value": flag.Value,
	})
}
