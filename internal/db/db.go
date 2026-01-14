package db

import (
	"database/sql"
	"errors"
	"fmt"
	"log"
	"net"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	gormsqlite "github.com/glebarez/sqlite"
	mysqlcfg "github.com/go-sql-driver/mysql"
	gormmysql "gorm.io/driver/mysql"
	"gorm.io/gorm"
)

const (
	defaultSQLitePath = "./data/app.db"
)

// Open returns a connected *gorm.DB using either MySQL or SQLite depending on env.
// Selection order:
// 1) DB_DRIVER if set (mysql|sqlite)
// 2) MYSQLHOST or MYSQL_URL presence => mysql
// 3) fallback to sqlite
func Open() (*gorm.DB, error) {
	driver := strings.ToLower(strings.TrimSpace(os.Getenv("DB_DRIVER")))
	if driver == "" {
		if os.Getenv("MYSQLHOST") != "" || os.Getenv("MYSQL_URL") != "" {
			driver = "mysql"
		} else {
			driver = "sqlite"
		}
	}

	switch driver {
	case "mysql":
		return openMySQL()
	case "sqlite", "":
		return openSQLite()
	default:
		return nil, fmt.Errorf("db: unsupported DB_DRIVER %q", driver)
	}
}

func openSQLite() (*gorm.DB, error) {
	path := strings.TrimSpace(os.Getenv("SQLITE_PATH"))
	if path == "" {
		path = defaultSQLitePath
	}

	// Ensure directory exists when using file-based sqlite
	if !strings.HasPrefix(path, "file:") {
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			return nil, fmt.Errorf("db: creating sqlite directory: %w", err)
		}
	}

	log.Printf("db: using sqlite database at %s", path)
	db, err := gorm.Open(gormsqlite.Open(path), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("db: open sqlite: %w", err)
	}
	return db, nil
}

func openMySQL() (*gorm.DB, error) {
	cfg, err := buildMySQLConfig()
	if err != nil {
		return nil, err
	}

	dsn := cfg.FormatDSN()
	log.Printf("db: using mysql at %s/%s (user=%s)", cfg.Addr, cfg.DBName, cfg.User)

	db, err := gorm.Open(gormmysql.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("db: open mysql: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("db: mysql sql db: %w", err)
	}

	sqlDB.SetMaxOpenConns(20)
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetConnMaxLifetime(time.Hour)

	if err := pingWithRetry(sqlDB, 30, 2*time.Second); err != nil {
		return nil, err
	}

	return db, nil
}

func buildMySQLConfig() (*mysqlcfg.Config, error) {
	if raw := strings.TrimSpace(os.Getenv("MYSQL_URL")); raw != "" {
		return configFromURL(raw)
	}

	host := firstNonEmpty(
		os.Getenv("MYSQLHOST"),
		os.Getenv("MYSQL_HOST"),
		os.Getenv("DB_HOST"),
	)
	if host == "" {
		return nil, errors.New("db: MYSQLHOST is required for mysql")
	}

	port := firstNonEmpty(
		os.Getenv("MYSQLPORT"),
		os.Getenv("MYSQL_PORT"),
		os.Getenv("DB_PORT"),
	)
	if port == "" {
		port = "3306"
	}

	user := firstNonEmpty(
		os.Getenv("MYSQLUSER"),
		os.Getenv("MYSQL_USER"),
		os.Getenv("DB_USER"),
	)
	if user == "" {
		user = "root"
	}

	pass := firstNonEmpty(
		os.Getenv("MYSQLPASSWORD"),
		os.Getenv("MYSQL_PASSWORD"),
		os.Getenv("DB_PASSWORD"),
	)

	dbName := firstNonEmpty(
		os.Getenv("MYSQLDATABASE"),
		os.Getenv("MYSQL_DATABASE"),
		os.Getenv("DB_NAME"),
	)
	if dbName == "" {
		return nil, errors.New("db: MYSQLDATABASE is required for mysql")
	}

	return &mysqlcfg.Config{
		User:                 user,
		Passwd:               pass,
		Net:                  "tcp",
		Addr:                 net.JoinHostPort(host, port),
		DBName:               dbName,
		Params:               map[string]string{"charset": "utf8mb4", "parseTime": "true", "loc": "UTC"},
		AllowNativePasswords: true,
	}, nil
}

func configFromURL(raw string) (*mysqlcfg.Config, error) {
	u, err := url.Parse(raw)
	if err != nil {
		return nil, fmt.Errorf("db: parse MYSQL_URL: %w", err)
	}
	if u.Scheme != "mysql" {
		return nil, fmt.Errorf("db: MYSQL_URL must use mysql scheme, got %s", u.Scheme)
	}

	host := u.Hostname()
	if host == "" {
		return nil, errors.New("db: MYSQL_URL missing host")
	}
	port := u.Port()
	if port == "" {
		port = "3306"
	}

	user := ""
	pass := ""
	if u.User != nil {
		user = u.User.Username()
		pass, _ = u.User.Password()
	}

	dbName := strings.TrimPrefix(u.Path, "/")
	if dbName == "" {
		return nil, errors.New("db: MYSQL_URL missing database name")
	}

	params := map[string]string{"charset": "utf8mb4", "parseTime": "true", "loc": "UTC"}
	for key, vals := range u.Query() {
		if len(vals) > 0 {
			params[key] = vals[0]
		}
	}

	return &mysqlcfg.Config{
		User:                 user,
		Passwd:               pass,
		Net:                  "tcp",
		Addr:                 net.JoinHostPort(host, port),
		DBName:               dbName,
		Params:               params,
		AllowNativePasswords: true,
	}, nil
}

func pingWithRetry(db *sql.DB, attempts int, delay time.Duration) error {
	var err error
	for i := 1; i <= attempts; i++ {
		if err = db.Ping(); err == nil {
			return nil
		}
		log.Printf("db: mysql ping attempt %d/%d failed: %v", i, attempts, err)
		time.Sleep(delay)
	}
	return fmt.Errorf("db: mysql ping failed after %d attempts: %w", attempts, err)
}

func firstNonEmpty(values ...string) string {
	for _, v := range values {
		v = strings.TrimSpace(v)
		if v != "" {
			return v
		}
	}
	return ""
}
