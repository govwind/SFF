package models

import "time"

type Project struct {
	ID        uint      `json:"id"` // gorm by default makes it primary key
	Name      string    `json:"name"`
	Key       string    `json:"key"` // generated for api calls
	Flags     []Flag    `gorm:"constraint:OnDelete:CASCADE" json:"flags"`
	CreatedAt time.Time `json:"createdAt"`
}
