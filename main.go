package main

import (
	"backend/config"
	_ "backend/docs"
	"backend/routes"
	"log"
	"net/http"
	"os"
	"strings"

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
	if err := godotenv.Load(); err != nil && !os.IsNotExist(err) {
		log.Printf("main: failed loading .env: %v", err)
	}

	e := echo.New()

	// Initialize Database
	config.InitDB()

	os.Mkdir("assets", 0777)

	e.GET("/swagger/*", echoSwagger.WrapHandler)
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{
			"status": "ok",
		})
	})

	allowOrigins := getCORSAllowOrigins()
	// Apply CORS middleware with custom config (allowlist, no credentials)
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: allowOrigins,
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
		MaxAge: 86400,
	}))
	// Explicit OPTIONS handler to satisfy preflight for any route
	e.OPTIONS("/*", func(c echo.Context) error {
		return c.NoContent(http.StatusNoContent)
	})

	e.Static("/assets", "./assets")

	// Register Routes
	routes.InitRoutes(e)

	// Start Server
	// Prefer platform-provided PORT (e.g., Vercel/Render), fallback to APP_PORT or 8000
	port := os.Getenv("PORT")
	if port == "" {
		port = os.Getenv("APP_PORT")
	}
	if port == "" {
		port = "8000"
	}

	host := strings.TrimSpace(os.Getenv("HOST"))
	if host == "" {
		host = "0.0.0.0"
	}

	e.Logger.Fatal(e.Start(host + ":" + port))

}

func getCORSAllowOrigins() []string {
	raw := strings.TrimSpace(os.Getenv("ALLOWED_ORIGINS"))
	if raw == "" {
		raw = strings.TrimSpace(os.Getenv("CORS_ALLOW_ORIGINS"))
	}
	if raw == "" {
		return []string{
			"https://trip-seven-red.vercel.app",
			"https://trip-gnc5.vercel.app",
			"http://localhost:5173",
			"http://localhost:3000",
		}
	}
	parts := strings.Split(raw, ",")
	origins := make([]string, 0, len(parts))
	seen := make(map[string]struct{}, len(parts))
	for _, part := range parts {
		origin := strings.TrimSpace(part)
		if origin == "" {
			continue
		}
		origin = strings.TrimRight(origin, "/")
		if origin == "" {
			continue
		}
		if _, exists := seen[origin]; exists {
			continue
		}
		seen[origin] = struct{}{}
		origins = append(origins, origin)
	}
	if len(origins) == 0 {
		return []string{
			"https://trip-seven-red.vercel.app",
			"https://trip-gnc5.vercel.app",
			"http://localhost:5173",
			"http://localhost:3000",
		}
	}
	return origins
}
