package controllers

import (
	"backend/config"
	"backend/helper"
	"backend/models"
	"backend/request"
	"backend/response"
	"errors"
	"math"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

// CreateOrUpdateReview godoc
// @Summary Create or update a review for a destination
// @Description Allow authenticated users to create or update their review for a destination
// @Tags Destinations
// @Accept json
// @Produce json
// @Param id path int true "Destination ID"
// @Param input body request.CreateReviewInput true "Review payload"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]interface{}
// @Failure 401 {object} map[string]interface{}
// @Failure 404 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destination/{id}/reviews [post]
func CreateOrUpdateReview(c echo.Context) error {
	destinationIDParam := c.Param("id")
	destinationID, err := strconv.Atoi(destinationIDParam)
	if err != nil {
		return c.JSON(http.StatusBadRequest, helper.APIResponse("Invalid destination ID", http.StatusBadRequest, "error", nil))
	}

	var input request.CreateReviewInput
	if err := c.Bind(&input); err != nil {
		return c.JSON(http.StatusBadRequest, helper.APIResponse("Invalid request body", http.StatusBadRequest, "error", nil))
	}

	if err := helper.ValidateInput(&input); err != nil {
		errors := helper.FormatValidationError(err)
		return c.JSON(http.StatusBadRequest, helper.APIResponse("Validation error", http.StatusBadRequest, "error", errors))
	}

	userID, err := extractUserIDFromContext(c)
	if err != nil {
		return c.JSON(http.StatusUnauthorized, helper.APIResponse("Unauthorized Access", http.StatusUnauthorized, "error", nil))
	}

	var destination models.Destination
	if err := config.DB.First(&destination, "id = ?", destinationID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.JSON(http.StatusNotFound, helper.APIResponse("Destination not found", http.StatusNotFound, "error", nil))
		}
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to fetch destination", http.StatusInternalServerError, "error", nil))
	}

	var review models.Review
	err = config.DB.Where("destination_id = ? AND user_id = ?", destinationID, userID).First(&review).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		review = models.Review{
			DestinationID: uint(destinationID),
			UserID:        userID,
			Rating:        input.Rating,
			Comment:       strings.TrimSpace(input.Comment),
		}
		if err := config.DB.Create(&review).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to create review", http.StatusInternalServerError, "error", nil))
		}
	} else if err == nil {
		review.Rating = input.Rating
		review.Comment = strings.TrimSpace(input.Comment)
		if err := config.DB.Save(&review).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to update review", http.StatusInternalServerError, "error", nil))
		}
	} else {
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to process review", http.StatusInternalServerError, "error", nil))
	}

	if err := config.DB.Preload("User").First(&review, review.ID).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to fetch review", http.StatusInternalServerError, "error", nil))
	}

	averageRating, reviewCount, err := calculateReviewStats(uint(destinationID))
	if err != nil {
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to calculate review statistics", http.StatusInternalServerError, "error", nil))
	}

	responsePayload := map[string]interface{}{
		"review":         convertReviewToResponse(review),
		"average_rating": averageRating,
		"review_count":   reviewCount,
	}

	return c.JSON(http.StatusOK, helper.APIResponse("Review saved successfully", http.StatusOK, "success", responsePayload))
}

// GetReviewsByDestination godoc
// @Summary Get reviews for a destination
// @Description Retrieve all reviews for a destination along with aggregated rating data
// @Tags Destinations
// @Accept json
// @Produce json
// @Param id path int true "Destination ID"
// @Success 200 {object} map[string]interface{}
// @Failure 404 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destination/{id}/reviews [get]
func GetReviewsByDestination(c echo.Context) error {
	destinationIDParam := c.Param("id")
	destinationID, err := strconv.Atoi(destinationIDParam)
	if err != nil {
		return c.JSON(http.StatusBadRequest, helper.APIResponse("Invalid destination ID", http.StatusBadRequest, "error", nil))
	}

	var destination models.Destination
	if err := config.DB.First(&destination, "id = ?", destinationID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.JSON(http.StatusNotFound, helper.APIResponse("Destination not found", http.StatusNotFound, "error", nil))
		}
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to fetch destination", http.StatusInternalServerError, "error", nil))
	}

	var reviews []models.Review
	if err := config.DB.Preload("User").Where("destination_id = ?", destinationID).Order("created_at DESC").Find(&reviews).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to fetch reviews", http.StatusInternalServerError, "error", nil))
	}

	averageRating, reviewCount, err := calculateReviewStats(uint(destinationID))
	if err != nil {
		return c.JSON(http.StatusInternalServerError, helper.APIResponse("Failed to calculate review statistics", http.StatusInternalServerError, "error", nil))
	}

	responsePayload := map[string]interface{}{
		"reviews":        convertReviewsToResponse(reviews),
		"average_rating": averageRating,
		"review_count":   reviewCount,
	}

	return c.JSON(http.StatusOK, helper.APIResponse("Reviews fetched successfully", http.StatusOK, "success", responsePayload))
}

func extractUserIDFromContext(c echo.Context) (uint, error) {
	authHeader := c.Request().Header.Get("Authorization")
	const bearer = "Bearer "
	if !strings.HasPrefix(authHeader, bearer) {
		return 0, errors.New("missing bearer token")
	}

	tokenString := strings.TrimPrefix(authHeader, bearer)
	claims := &helper.JWTClaims{}

	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET_KEY")), nil
	})
	if err != nil || !token.Valid {
		return 0, errors.New("invalid token")
	}

	return claims.UserID, nil
}

func calculateReviewStats(destinationID uint) (float64, int64, error) {
	var stats struct {
		Average float64
		Count   int64
	}

	if err := config.DB.
		Model(&models.Review{}).
		Where("destination_id = ?", destinationID).
		Select("COALESCE(AVG(rating), 0) AS average, COUNT(*) AS count").
		Scan(&stats).Error; err != nil {
		return 0, 0, err
	}

	roundedAverage := 0.0
	if stats.Count > 0 {
		roundedAverage = math.Round(stats.Average*10) / 10
	}

	return roundedAverage, stats.Count, nil
}

func convertReviewsToResponse(reviews []models.Review) []response.Review {
	responses := make([]response.Review, 0, len(reviews))
	for _, rev := range reviews {
		responses = append(responses, convertReviewToResponse(rev))
	}
	return responses
}

func convertReviewToResponse(review models.Review) response.Review {
	var fileURL string
	if review.User.File != "" {
		base := strings.TrimSuffix(os.Getenv("APP_BASE"), "/")
		if base != "" {
			fileURL = base + "/" + review.User.File
		} else {
			fileURL = review.User.File
		}
	}

	return response.Review{
		ID:        review.ID,
		Rating:    review.Rating,
		Comment:   review.Comment,
		CreatedAt: review.CreatedAt,
		User: response.ReviewUser{
			ID:        review.User.ID,
			Username:  review.User.Username,
			FirstName: review.User.FirstName,
			LastName:  review.User.LastName,
			File:      fileURL,
		},
	}
}
