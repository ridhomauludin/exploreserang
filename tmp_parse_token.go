//go:build ignore
// +build ignore

package main

import (
    "backend/helper"
    "fmt"
    "log"
    "github.com/joho/godotenv"
    jwt4 "github.com/golang-jwt/jwt/v4"
)

func main() {
    if err := godotenv.Load(); err != nil {
        log.Fatal(err)
    }
    tokenString, err := helper.GenerateJWT(1, "admin", "admin")
    if err != nil {
        panic(err)
    }
    secret := []byte("replace-with-strong-secret")
    token, err := jwt4.Parse(tokenString, func(token *jwt4.Token) (interface{}, error) {
        return secret, nil
    })
    if err != nil {
        panic(err)
    }
    claims := token.Claims.(jwt4.MapClaims)
    fmt.Println("role=", claims["role"])
}
