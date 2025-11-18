package config

import (
	"backend/helper"
	"backend/models"
	"errors"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/glebarez/sqlite"
	"github.com/joho/godotenv"
	"gorm.io/driver/mysql"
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

	connectDatabase()
}

func connectDatabase() {
	driver := strings.TrimSpace(os.Getenv("DB_DRIVER"))
	if driver == "" {
		driver = "mysql"
	}

	var (
		err error
		db  *gorm.DB
	)

	switch strings.ToLower(driver) {
	case "sqlite":
		dsn := strings.TrimSpace(os.Getenv("DB_DSN"))
		if dsn == "" {
			dsn = fallbackString(os.Getenv("DB_NAME"), "file::memory:?cache=shared")
		}
		db, err = gorm.Open(sqlite.Open(dsn), &gorm.Config{})
	default:
		dsn := strings.TrimSpace(os.Getenv("DB_DSN"))
		if dsn == "" {
			// Get database credentials from environment variables
			dbUser := os.Getenv("DB_USER")
			dbPassword := os.Getenv("DB_PASSWORD")
			dbHost := os.Getenv("DB_HOST")
			dbPort := os.Getenv("DB_PORT")
			dbName := os.Getenv("DB_NAME")

			// Build DSN
			dsn = fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
				dbUser, dbPassword, dbHost, dbPort, dbName)
		}
		db, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	}

	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	DB = db

	// AutoMigrate models
	DB.AutoMigrate(
		&models.User{},
		&models.Destination{},
		&models.VideoContent{},
		&models.Image{},
		&models.City{},
		&models.VideoContentView{},
		&models.Review{},
	)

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

func fallbackString(value, fallback string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return fallback
	}
	return value
}
