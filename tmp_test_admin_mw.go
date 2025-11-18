//go:build ignore
// +build ignore

package main

import (
    "backend/middlewares"
    "backend/helper"
    "github.com/labstack/echo/v4"
    "github.com/joho/godotenv"
    "log"
    "net/http/httptest"
)

func main() {
    if err := godotenv.Load(); err != nil {
        log.Fatal(err)
    }
    token, err := helper.GenerateJWT(1, "admin", "admin")
    if err != nil {
        log.Fatal(err)
    }
    e := echo.New()
    h := func(c echo.Context) error {
        return c.String(200, "ok")
    }
    handler := middlewares.AdminOnly(h)

    req := httptest.NewRequest("GET", "/dashboard/count-data", nil)
    req.Header.Set("Authorization", "Bearer "+token)
    rec := httptest.NewRecorder()
    c := e.NewContext(req, rec)

    if err := handler(c); err != nil {
        log.Fatal(err)
    }

    log.Println("status", rec.Code, "body", rec.Body.String())
}
