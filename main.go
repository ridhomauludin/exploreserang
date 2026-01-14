package main

import (
	"backend/config"
	_ "backend/docs"
	"backend/routes"
	"log"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"

	gincors "github.com/gin-contrib/cors"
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

	corsCfg := buildCORSGinConfig()
	e.Use(mustGinCORSMiddleware(corsCfg))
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

func buildCORSGinConfig() gincors.Config {
	cfg := gincors.DefaultConfig()
	cfg.AllowOrigins = getCORSAllowOrigins()
	if allowVercelPreviewOrigins() {
		cfg.AllowOrigins = appendOrigin(cfg.AllowOrigins, "https://*.vercel.app")
		cfg.AllowWildcard = true
	}
	cfg.AllowMethods = []string{
		http.MethodGet,
		http.MethodHead,
		http.MethodPost,
		http.MethodPut,
		http.MethodPatch,
		http.MethodDelete,
		http.MethodOptions,
	}
	cfg.AllowHeaders = []string{
		echo.HeaderOrigin,
		echo.HeaderContentType,
		echo.HeaderAccept,
		echo.HeaderAuthorization,
		"X-Requested-With",
		echo.HeaderAccessControlRequestMethod,
		echo.HeaderAccessControlRequestHeaders,
	}
	cfg.ExposeHeaders = []string{
		echo.HeaderContentType,
	}
	cfg.MaxAge = 12 * time.Hour
	cfg.OptionsResponseStatusCode = http.StatusNoContent
	return cfg
}

func mustGinCORSMiddleware(cfg gincors.Config) echo.MiddlewareFunc {
	mw, err := newGinCORSAdapter(cfg)
	if err != nil {
		log.Fatalf("failed to configure CORS: %v", err)
	}
	return mw
}

type ginCORSAdapter struct {
	allowAllOrigins           bool
	allowCredentials          bool
	allowOriginFunc           func(string) bool
	allowOrigins              []string
	wildcardOrigins           [][]string
	normalHeaders             http.Header
	preflightHeaders          http.Header
	optionsResponseStatusCode int
}

var originRegex = regexp.MustCompile(`^/(.+)/[gimuy]?$`)

func newGinCORSAdapter(cfg gincors.Config) (echo.MiddlewareFunc, error) {
	if err := cfg.Validate(); err != nil {
		return nil, err
	}

	for _, origin := range cfg.AllowOrigins {
		if origin == "*" {
			cfg.AllowAllOrigins = true
			break
		}
	}

	if cfg.OptionsResponseStatusCode == 0 {
		cfg.OptionsResponseStatusCode = http.StatusNoContent
	}

	adapter := ginCORSAdapter{
		allowAllOrigins:           cfg.AllowAllOrigins,
		allowCredentials:          cfg.AllowCredentials,
		allowOriginFunc:           cfg.AllowOriginFunc,
		allowOrigins:              normalizeList(cfg.AllowOrigins),
		wildcardOrigins:           parseWildcardRules(cfg.AllowOrigins, cfg.AllowWildcard),
		normalHeaders:             buildNormalHeaders(cfg),
		preflightHeaders:          buildPreflightHeaders(cfg),
		optionsResponseStatusCode: cfg.OptionsResponseStatusCode,
	}

	return adapter.handle, nil
}

func (c ginCORSAdapter) handle(next echo.HandlerFunc) echo.HandlerFunc {
	return func(ctx echo.Context) error {
		req := ctx.Request()
		origin := normalizeOrigin(req.Header.Get(echo.HeaderOrigin))
		if origin == "" || isSameHost(origin, req.Host) {
			return next(ctx)
		}

		if !c.isOriginAllowed(origin) {
			return ctx.NoContent(http.StatusForbidden)
		}

		resHeaders := ctx.Response().Header()

		if req.Method == http.MethodOptions {
			copyHeaders(resHeaders, c.preflightHeaders)

			if reqHeaders := req.Header.Get(echo.HeaderAccessControlRequestHeaders); reqHeaders != "" {
				resHeaders.Set(echo.HeaderAccessControlAllowHeaders, reqHeaders)
			}

			if !c.allowAllOrigins {
				resHeaders.Set(echo.HeaderAccessControlAllowOrigin, origin)
			}
			return ctx.NoContent(c.optionsResponseStatusCode)
		}

		copyHeaders(resHeaders, c.normalHeaders)
		if !c.allowAllOrigins {
			resHeaders.Set(echo.HeaderAccessControlAllowOrigin, origin)
		}

		return next(ctx)
	}
}

func (c ginCORSAdapter) isOriginAllowed(origin string) bool {
	if origin == "" {
		return false
	}

	if c.allowAllOrigins {
		return true
	}

	for _, value := range c.allowOrigins {
		if !originRegex.MatchString(value) && value == origin {
			return true
		}
		if originRegex.MatchString(value) &&
			regexp.MustCompile(originRegex.FindStringSubmatch(value)[1]).MatchString(origin) {
			return true
		}
	}

	if len(c.wildcardOrigins) > 0 && validateWildcardOrigin(origin, c.wildcardOrigins) {
		return true
	}

	if c.allowOriginFunc != nil {
		return c.allowOriginFunc(origin)
	}

	if strings.HasSuffix(origin, ".vercel.app") && containsOriginSuffix(c.allowOrigins, ".vercel.app") {
		return true
	}

	return false
}

func buildNormalHeaders(cfg gincors.Config) http.Header {
	headers := make(http.Header)

	if cfg.AllowCredentials {
		headers.Set(echo.HeaderAccessControlAllowCredentials, "true")
	}

	if len(cfg.ExposeHeaders) > 0 {
		exposeHeaders := convertList(normalizeList(cfg.ExposeHeaders), http.CanonicalHeaderKey)
		headers.Set(echo.HeaderAccessControlExposeHeaders, strings.Join(exposeHeaders, ","))
	}

	if cfg.AllowAllOrigins {
		headers.Set(echo.HeaderAccessControlAllowOrigin, "*")
	} else {
		headers.Set(echo.HeaderVary, echo.HeaderOrigin)
	}

	return headers
}

func buildPreflightHeaders(cfg gincors.Config) http.Header {
	headers := make(http.Header)

	if cfg.AllowCredentials {
		headers.Set(echo.HeaderAccessControlAllowCredentials, "true")
	}

	if len(cfg.AllowMethods) > 0 {
		allowMethods := convertList(normalizeList(cfg.AllowMethods), strings.ToUpper)
		headers.Set(echo.HeaderAccessControlAllowMethods, strings.Join(allowMethods, ","))
	}

	if len(cfg.AllowHeaders) > 0 {
		allowHeaders := convertList(normalizeList(cfg.AllowHeaders), http.CanonicalHeaderKey)
		headers.Set(echo.HeaderAccessControlAllowHeaders, strings.Join(allowHeaders, ","))
	}

	if cfg.MaxAge > 0 {
		headers.Set(echo.HeaderAccessControlMaxAge, strconv.FormatInt(int64(cfg.MaxAge/time.Second), 10))
	}

	if cfg.AllowPrivateNetwork {
		headers.Set("Access-Control-Allow-Private-Network", "true")
	}

	if cfg.AllowAllOrigins {
		headers.Set(echo.HeaderAccessControlAllowOrigin, "*")
	} else {
		headers.Add(echo.HeaderVary, echo.HeaderOrigin)
		headers.Add(echo.HeaderVary, echo.HeaderAccessControlRequestMethod)
		headers.Add(echo.HeaderVary, echo.HeaderAccessControlRequestHeaders)
	}

	return headers
}

func normalizeList(values []string) []string {
	if values == nil {
		return nil
	}
	distinct := make(map[string]struct{}, len(values))
	out := make([]string, 0, len(values))
	for _, v := range values {
		v = strings.TrimSpace(strings.ToLower(v))
		if v == "" {
			continue
		}
		if _, seen := distinct[v]; seen {
			continue
		}
		distinct[v] = struct{}{}
		out = append(out, v)
	}
	return out
}

func convertList(values []string, fn func(string) string) []string {
	out := make([]string, 0, len(values))
	for _, v := range values {
		out = append(out, fn(v))
	}
	return out
}

func parseWildcardRules(allowOrigins []string, allowWildcard bool) [][]string {
	rules := [][]string{}
	if !allowWildcard {
		return rules
	}

	for _, origin := range allowOrigins {
		if !strings.Contains(origin, "*") {
			continue
		}

		if strings.Count(origin, "*") > 1 {
			log.Printf("cors: ignoring invalid wildcard origin %s", origin)
			continue
		}

		i := strings.Index(origin, "*")
		if i == 0 {
			rules = append(rules, []string{"*", origin[1:]})
			continue
		}
		if i == len(origin)-1 {
			rules = append(rules, []string{origin[:i], "*"})
			continue
		}

		rules = append(rules, []string{origin[:i], origin[i+1:]})
	}

	return rules
}

func validateWildcardOrigin(origin string, rules [][]string) bool {
	for _, rule := range rules {
		if rule[0] == "*" && strings.HasSuffix(origin, rule[1]) {
			return true
		}
		if rule[1] == "*" && strings.HasPrefix(origin, rule[0]) {
			return true
		}
		if strings.HasPrefix(origin, rule[0]) && strings.HasSuffix(origin, rule[1]) {
			return true
		}
	}
	return false
}

func containsOriginSuffix(origins []string, suffix string) bool {
	for _, origin := range origins {
		if strings.HasSuffix(origin, suffix) || origin == "*"+suffix {
			return true
		}
	}
	return false
}

func copyHeaders(dst, src http.Header) {
	for key, values := range src {
		dst[key] = values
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
	origin = normalizeOrigin(origin)
	for _, existing := range origins {
		if existing == origin {
			return origins
		}
	}
	return append(origins, origin)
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

func isSameHost(origin, host string) bool {
	return origin == "http://"+host || origin == "https://"+host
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
