package database

import (
	"log"
	"os"
	"ssf/models"

	"github.com/redis/go-redis/v9"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var (
	DB  *gorm.DB
	RDB *redis.Client
)

func Init() {
	var err error

	DB, err = gorm.Open(
		sqlite.Open(os.Getenv("DB_PATH")+"?_foreign_keys=on"),
		&gorm.Config{},
	)
	if err != nil {
		log.Fatal(err)
	}

	if err := DB.AutoMigrate(&models.Project{}, &models.Flag{}); err != nil {
		log.Fatal(err)
	}

	RDB = redis.NewClient(&redis.Options{Addr: os.Getenv("REDIS_ADDR")})
}
