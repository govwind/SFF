package models

import "time"

type Flag struct {
	ID        uint      `json:"id"`                                              // gorm by default makes it primary key
	ProjectID uint      `json:"projectId" gorm:"uniqueIndex:comp_index_project"` // auto infers foreign key
	Name      string    `json:"name"`                                            // user given name
	Key       string    `json:"key" gorm:"uniqueIndex:comp_index_project"`       // generated from name for api calls
	Value     bool      `json:"value"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}
