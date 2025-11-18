//go:build ignore
// +build ignore

package main

import (
    "backend/config"
    "backend/models"
    "fmt"
)

func main() {
    config.InitDB()
    var user models.User
    if err := config.DB.Where("username = ?", "developer").First(&user).Error; err != nil {
        panic(err)
    }
    fmt.Printf("username=%s role=%s\n", user.Username, user.Role)
}
