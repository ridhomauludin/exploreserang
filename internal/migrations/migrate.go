package migrations

import (
	"backend/models"

	"gorm.io/gorm"
)

// Models returns the list of structs to be automigrated.
func Models() []interface{} {
	return []interface{}{
		&models.User{},
		&models.Destination{},
		&models.VideoContent{},
		&models.Image{},
		&models.City{},
		&models.VideoContentView{},
		&models.Review{},
	}
}

// Apply runs AutoMigrate for all known models.
func Apply(db *gorm.DB) error {
	return db.AutoMigrate(Models()...)
}
