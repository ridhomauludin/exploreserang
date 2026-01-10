package models

import (
	"time"

	"gorm.io/gorm"
)

type Destination struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	Name             string         `json:"name"`
	CityID           uint           `json:"city_id"`
	City             City           `json:"city" gorm:"foreignKey:CityID;references:ID"`
	Position         float64        `json:"position"`
	Address          string         `json:"address"`
	OperationalHours string         `json:"operational_hours"`
	OperationalDays  string         `json:"operational_days"`
	TicketPrice      string         `json:"ticket_price"`
	Category         string         `json:"category"`
	Description      string         `json:"description"`
	Facilities       string         `json:"facilities"`
	CreatedAt        time.Time      `json:"created_at"`
	Images           []Image        `json:"images" gorm:"foreignKey:DestinationID"`
	VideoContents    []VideoContent `json:"video_contents" gorm:"foreignKey:DestinationID"`
	Reviews          []Review       `json:"reviews" gorm:"foreignKey:DestinationID" swaggerignore:"true"`
}

func (b *Destination) AfterCreate(tx *gorm.DB) (err error) {
	return tx.Model(b).Preload("Images").Error
}
