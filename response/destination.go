package response

import "time"

type DestinationResponse struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	Name             string         `json:"name"`
	City             City           `json:"city" gorm:"foreignKey:CityID;references:ID"`
	Position         float64        `json:"position"`
	Address          string         `json:"address"`
	OperationalHours string         `json:"operational_hours"`
	OperationalDays  string         `json:"operational_days"`
	TicketPrice      string         `json:"ticket_price"`
	Category         string         `json:"category"`
	Description      string         `json:"description"`
	Facilities       []string       `json:"facilities"`
	CreatedAt        time.Time      `json:"created_at"`
	Images           []Image        `json:"images" gorm:"foreignKey:DestinationID"`
	VideoContents    []VideoContent `json:"video_contents" gorm:"foreignKey:DestinationID"`
	DistanceKm       *float64       `json:"distance_km,omitempty"`
	ViewCount        *int64         `json:"view_count,omitempty"`
	AverageRating    *float64       `json:"average_rating,omitempty"`
	ReviewCount      int64          `json:"review_count"`
	Reviews          []Review       `json:"reviews,omitempty"`
}

type City struct {
	ID   uint   `gorm:"primaryKey" json:"id"`
	Name string `json:"name"`
}

type Image struct {
	DestinationID uint   `json:"destination_id"`
	URL           string `json:"url"`
}

type VideoContent struct {
	ID            uint   `json:"id"`
	DestinationID uint   `json:"destination_id"`
	Title         string `json:"title"`
	URL           string `json:"url"`
	Description   string `json:"description"`
}
