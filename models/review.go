package models

import (
	"time"

	"gorm.io/gorm"
)

type Review struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	DestinationID uint           `json:"destination_id"`
	Destination   Destination    `json:"-" gorm:"foreignKey:DestinationID" swaggerignore:"true"`
	UserID        uint           `json:"user_id"`
	User          User           `json:"-" gorm:"foreignKey:UserID" swaggerignore:"true"`
	Rating        int            `json:"rating"`
	Comment       string         `json:"comment"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `json:"-" gorm:"index"`
}
