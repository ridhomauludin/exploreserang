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

	allowedOrigins, allowVercelPreview := allowedOriginsSet()
	e.Use(corsMiddleware(allowedOrigins, allowVercelPreview))
	// Explicit OPTIONS handler to satisfy preflight for any route
	e.OPTIONS("/*", func(c echo.Context) error {
		return c.NoContent(http.StatusNoContent)
	})

	// Initialize Database
	config.InitDB()

	os.Mkdir("assets", 0777)

	e.GET("/swagger/*", echoSwagger.WrapHandler)
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{
			"status": "ok",
		})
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

	startPorts := uniquePorts([]string{
		port,
		"8080", // common platform default
		"8000", // previous fallback
		"80",   // in case domain target port is left at default
	})
	startServers(e, host, startPorts)

}

func allowedOriginsSet() (map[string]bool, bool) {
	origins := getCORSAllowOrigins()
	allowed := make(map[string]bool, len(origins))
	for _, origin := range origins {
		allowed[origin] = true
	}
	return allowed, allowVercelPreviewOrigins()
}

func corsMiddleware(allowedOrigins map[string]bool, allowVercelPreview bool) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			origin := normalizeOrigin(c.Request().Header.Get(echo.HeaderOrigin))
			if isOriginAllowed(origin, allowedOrigins, allowVercelPreview) {
				headers := c.Response().Header()
				headers.Set(echo.HeaderAccessControlAllowOrigin, origin)
				headers.Set(echo.HeaderVary, echo.HeaderOrigin)
				headers.Set(echo.HeaderAccessControlAllowMethods, "GET,POST,PUT,PATCH,DELETE,OPTIONS")

				reqHeaders := c.Request().Header.Get(echo.HeaderAccessControlRequestHeaders)
				if reqHeaders != "" {
					headers.Set(echo.HeaderAccessControlAllowHeaders, reqHeaders)
				} else {
					headers.Set(echo.HeaderAccessControlAllowHeaders, "Content-Type, Authorization")
				}
			}

			if c.Request().Method == http.MethodOptions {
				return c.NoContent(http.StatusNoContent)
			}

			return next(c)
		}
	}
}

func getCORSAllowOrigins() []string {
	raw := strings.TrimSpace(os.Getenv("ALLOWED_ORIGINS"))
	if raw == "" {
		raw = strings.TrimSpace(os.Getenv("CORS_ALLOW_ORIGINS"))
	}
	origins := parseCORSOrigins(raw)
	if allowVercelPreviewOrigins() {
		origins = appendOrigin(origins, "https://*.vercel.app")
	}
	if len(origins) == 0 {
		return []string{
			"http://localhost:5173",
			"http://localhost:3000",
		}
	}
	return origins
}

func parseCORSOrigins(raw string) []string {
	if raw == "" {
		return nil
	}
	parts := strings.Split(raw, ",")
	origins := make([]string, 0, len(parts))
	seen := make(map[string]struct{}, len(parts))
	for _, part := range parts {
		origin := normalizeOrigin(part)
		if origin == "" {
			continue
		}
		if _, exists := seen[origin]; exists {
			continue
		}
		seen[origin] = struct{}{}
		origins = append(origins, origin)
	}
	return origins
}

func appendOrigin(origins []string, origin string) []string {
	for _, existing := range origins {
		if existing == origin {
			return origins
		}
	}
	return append(origins, origin)
}

func isOriginAllowed(origin string, allowedOrigins map[string]bool, allowVercelPreview bool) bool {
	if origin == "" {
		return false
	}

	if allowedOrigins[origin] {
		return true
	}

	if allowVercelPreview && strings.HasSuffix(origin, ".vercel.app") {
		return true
	}

	return false
}

func allowVercelPreviewOrigins() bool {
	return envBool("ALLOW_VERCEL_PREVIEW") || envBool("CORS_ALLOW_VERCEL_PREVIEW")
}

func envBool(key string) bool {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return false
	}
	switch strings.ToLower(value) {
	case "1", "true", "yes", "y", "on":
		return true
	default:
		return false
	}
}

func normalizeOrigin(origin string) string {
	origin = strings.TrimSpace(origin)
	origin = strings.TrimRight(origin, "/")
	return origin
}

func uniquePorts(ports []string) []string {
	seen := map[string]struct{}{}
	out := make([]string, 0, len(ports))
	for _, p := range ports {
		p = strings.TrimSpace(p)
		if p == "" {
			continue
		}
		if _, ok := seen[p]; ok {
			continue
		}
		seen[p] = struct{}{}
		out = append(out, p)
	}
	return out
}

func startServers(e *echo.Echo, host string, ports []string) {
	if len(ports) == 0 {
		log.Fatal("no ports provided to startServers")
	}

	for _, p := range ports {
		addr := host + ":" + p
		go func(a string) {
			log.Println("listening on", a)
			if err := e.Start(a); err != nil && err != http.ErrServerClosed {
				log.Printf("server on %s stopped: %v", a, err)
			}
		}(addr)
	}

	select {} // block forever; servers run in goroutines
}
