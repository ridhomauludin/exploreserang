package config

import (
	"backend/helper"
	dbconn "backend/internal/db"
	"backend/models"
	"errors"
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	// Load the appropriate .env file
	if err := godotenv.Load(); err != nil && !os.IsNotExist(err) {
		log.Printf("InitDB: failed loading .env: %v", err)
	}

	connectDatabase()
}

func TestInitDB() {
	// Load the test-specific .env file
	err := godotenv.Load(".env.test")
	if err != nil {
		log.Fatal("Error loading .env.test file")
	}

	// Force isolated in-memory sqlite for tests
	_ = os.Setenv("DB_DRIVER", "sqlite")
	_ = os.Setenv("SQLITE_PATH", "file::memory:?cache=shared")

	connectDatabase()
}

func connectDatabase() {
	db, err := dbconn.Open()
	if err != nil {
		log.Fatalf("connectDatabase: %v", err)
	}

	DB = db

	// AutoMigrate models
	if err := DB.AutoMigrate(
		&models.User{},
		&models.Destination{},
		&models.VideoContent{},
		&models.Image{},
		&models.City{},
		&models.VideoContentView{},
		&models.Review{},
	); err != nil {
		log.Fatalf("Failed to automigrate models: %v", err)
	}
	log.Printf("connectDatabase: migrations completed")

	SeedDefaultCities()
	ensureAdminAccount()
}

func ensureAdminAccount() {
	username := strings.TrimSpace(os.Getenv("ADMIN_USERNAME"))
	email := strings.TrimSpace(os.Getenv("ADMIN_EMAIL"))
	password := os.Getenv("ADMIN_PASSWORD")

	if username == "" || email == "" || password == "" {
		log.Println("ensureAdminAccount: ADMIN_* variables are not fully configured, skipping bootstrap")
		return
	}

	firstName := fallbackString(os.Getenv("ADMIN_FIRST_NAME"), "Admin")
	lastName := fallbackString(os.Getenv("ADMIN_LAST_NAME"), "User")
	city := fallbackString(os.Getenv("ADMIN_CITY"), "Jakarta")

	var user models.User
	err := DB.Where("username = ? OR email = ?", username, email).First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		hashedPassword, hashErr := helper.HashPassword(password)
		if hashErr != nil {
			log.Printf("ensureAdminAccount: failed to hash password: %v", hashErr)
			return
		}

		user = models.User{
			Username:    username,
			FirstName:   firstName,
			LastName:    lastName,
			Email:       email,
			City:        city,
			Password:    hashedPassword,
			Role:        "admin",
			Category:    "admin",
			PhoneNumber: "",
			Gender:      "",
		}

		if err := DB.Create(&user).Error; err != nil {
			log.Printf("ensureAdminAccount: failed to create admin user: %v", err)
			return
		}

		log.Printf("ensureAdminAccount: admin user %s created", username)
		return
	}

	if err != nil {
		log.Printf("ensureAdminAccount: failed to query admin user: %v", err)
		return
	}

	updates := map[string]interface{}{}
	if user.Role != "admin" {
		updates["role"] = "admin"
	}

	if !helper.CheckPasswordHash(password, user.Password) {
		hashedPassword, hashErr := helper.HashPassword(password)
		if hashErr != nil {
			log.Printf("ensureAdminAccount: failed to hash password for update: %v", hashErr)
			return
		}
		updates["password"] = hashedPassword
	}

	if len(updates) == 0 {
		return
	}

	if err := DB.Model(&user).Updates(updates).Error; err != nil {
		log.Printf("ensureAdminAccount: failed to update admin user: %v", err)
		return
	}

	log.Printf("ensureAdminAccount: admin user %s updated", user.Username)
}

func SeedDefaultCities() {
	defaultCities := []models.City{
		{Name: "Jakarta", Lat: "-6.2088", Long: "106.8456"},
		{Name: "Bandung", Lat: "-6.9175", Long: "107.6191"},
		{Name: "Surabaya", Lat: "-7.2575", Long: "112.7521"},
		{Name: "Serang", Lat: "-6.1200", Long: "106.1500"},
		{Name: "Cilegon", Lat: "-6.0026", Long: "106.0112"},
		{Name: "Tangerang", Lat: "-6.1783", Long: "106.6319"},
		{Name: "Tangerang Selatan", Lat: "-6.2950", Long: "106.7080"},
	}

	for _, city := range defaultCities {
		var count int64
		if err := DB.Model(&models.City{}).
			Where("LOWER(name) = ?", strings.ToLower(city.Name)).
			Count(&count).Error; err != nil {
			log.Printf("ensureDefaultCities: failed to check %s: %v", city.Name, err)
			continue
		}

		if count > 0 {
			continue
		}

		if err := DB.Create(&city).Error; err != nil {
			log.Printf("ensureDefaultCities: failed to seed %s: %v", city.Name, err)
		}
	}
}

func fallbackString(value, fallback string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return fallback
	}
	return value
}
