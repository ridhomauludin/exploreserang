package main

import (
	"backend/config"
	_ "backend/docs"
	"backend/routes"
	"log"
	"net/http"
	"os"

	echoSwagger "github.com/swaggo/echo-swagger"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
)

// @title           TRIPWISE API
// @version         1.0
// @description     API Documentation TripWise Capstone Project - Team 3
// @termsOfService  http://swagger.io/terms/

// @contact.name   API Support
// @contact.url    http://www.swagger.io/support
// @contact.email  support@swagger.io

// @license.name  Apache 2.0
// @license.url   http://www.apache.org/licenses/LICENSE-2.0.html

// @host      www.tripwise.my.id

// @securityDefinitions.basic  BasicAuth

// @externalDocs.description  OpenAPI
// @externalDocs.url          https://swagger.io/resources/open-api/

func main() {
	e := echo.New()

	// Initialize Database
	config.InitDB()

	os.Mkdir("assets", 0777)

	e.GET("/swagger/*", echoSwagger.WrapHandler)

	// Apply CORS middleware with custom config
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{
			http.MethodGet,
			http.MethodHead,
			http.MethodPost,
			http.MethodPut,
			http.MethodPatch,
			http.MethodDelete,
			http.MethodOptions,
		},
		AllowHeaders: []string{
			echo.HeaderOrigin,
			echo.HeaderContentType,
			echo.HeaderAccept,
			echo.HeaderAuthorization,
			"X-Requested-With",
		},
		ExposeHeaders: []string{
			echo.HeaderContentType,
		},
		AllowCredentials: true,
		MaxAge:           86400,
	}))
	// Explicit OPTIONS handler to satisfy preflight for any route
	e.OPTIONS("/*", func(c echo.Context) error {
		return c.NoContent(http.StatusNoContent)
	})

	e.Static("/assets", "./assets")

	// Register Routes
	routes.InitRoutes(e)

	// Start Server
	if err := godotenv.Load(); err != nil && !os.IsNotExist(err) {
		log.Printf("main: failed loading .env: %v", err)
	}

	// Prefer platform-provided PORT (e.g., Vercel/Render), fallback to APP_PORT or 8000
	port := os.Getenv("PORT")
	if port == "" {
		port = os.Getenv("APP_PORT")
	}
	if port == "" {
		port = "8000"
	}

	e.Logger.Fatal(e.Start(":" + port))

}
