package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"strconv"

	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

type MonthlyUserCount struct {
	Month string
	Count int
}

type DestinationReviewStat struct {
	DestinationID   uint    `json:"destination_id"`
	DestinationName string  `json:"destination_name"`
	CityName        string  `json:"city_name"`
	Category        string  `json:"category"`
	AverageRating   float64 `json:"average_rating"`
	ReviewCount     int64   `json:"review_count"`
}

// GetDashboardDataHandler godoc
// @Summary Fetch dashboard data summary
// @Description Retrieve a summary of users, destinations, video content, and destination categories for the dashboard
// @Tags Dashboard
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /dashboard/count-data [get]
func GetDashboardDataHandler(c echo.Context) error {
	var users []models.User
	var destinations []models.Destination
	var videoContents []models.VideoContent

	var natureCount, cultureCount, ecotourismCount int64

	// Fetch users, destinations, and video contents
	config.DB.Find(&users)
	config.DB.Find(&destinations)
	config.DB.Find(&videoContents)

	// Count destinations by categories (case-insensitive)
	config.DB.Model(&models.Destination{}).Where("UPPER(category) = ?", "NATURE").Count(&natureCount)
	config.DB.Model(&models.Destination{}).Where("UPPER(category) = ? OR UPPER(category) LIKE ?", "CULTURE & HISTORICAL", "%CULTURE%").Count(&cultureCount)
	config.DB.Model(&models.Destination{}).Where("UPPER(category) = ?", "RECREATIONAL").Count(&ecotourismCount)

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Dashboard data fetched successfully",
		"data": map[string]any{
			"user":         len(users),
			"destination":  len(destinations),
			"videoContent": len(videoContents),
			"destinationCategories": map[string]int64{
				"Nature":               natureCount,
				"Culture & Historical": cultureCount,
				"Recreational":         ecotourismCount,
			},
		},
	})
}

// GetDashboardGraphicDataHandler godoc
// @Summary Fetch monthly user registration data
// @Description Retrieve the number of user registrations grouped by month
// @Tags Dashboard
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /dashboard/graphic [get]
func GetDashboardGraphicDataHandler(c echo.Context) error {
	var userMonthlyCounts []MonthlyUserCount

	// Query for grouping user count by month with month abbreviation
	err := config.DB.Model(&models.User{}).
		Select("DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS count").
		Group("month").
		Scan(&userMonthlyCounts).Error
	if err != nil && err != gorm.ErrRecordNotFound {
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"message": "Failed to fetch user count by month",
			"error":   err.Error(),
		})
	}

	// Predefined list of months
	months := []string{"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"}

	// Initialize map with all months set to 0
	monthlyUserData := make(map[string]int)
	for _, month := range months {
		monthlyUserData[month] = 0
	}

	// Populate the map with data from the query
	for _, userCount := range userMonthlyCounts {
		monthlyUserData[userCount.Month] = userCount.Count
	}

	// Return response
	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Dashboard data fetched successfully",
		"data":    monthlyUserData,
	})
}

// GetDestinationStatsHandler godoc
// @Summary Fetch destination review statistics
// @Description Retrieve aggregated review data (average rating and review count) for each destination
// @Tags Dashboard
// @Produce json
// @Param limit query int false "Limit number of destinations returned"
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /dashboard/destination-stats [get]
func GetDestinationStatsHandler(c echo.Context) error {
	limitParam := c.QueryParam("limit")
	limit := 0

	if limitParam != "" {
		if parsedLimit, err := strconv.Atoi(limitParam); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}

	query := config.DB.
		Table("destinations d").
		Select(`
			d.id AS destination_id,
			d.name AS destination_name,
			COALESCE(c.name, '') AS city_name,
			d.category AS category,
			COALESCE(AVG(r.rating), 0) AS average_rating,
			COUNT(r.id) AS review_count`).
		Joins("LEFT JOIN cities c ON c.id = d.city_id").
		Joins("LEFT JOIN reviews r ON r.destination_id = d.id").
		Group("d.id, d.name, c.name, d.category").
		Order("review_count DESC")

	if limit > 0 {
		query = query.Limit(limit)
	}

	var stats []DestinationReviewStat
	if err := query.Scan(&stats).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]interface{}{
			"message": "Failed to fetch destination statistics",
			"error":   err.Error(),
		})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Destination statistics fetched successfully",
		"data":    stats,
	})
}
