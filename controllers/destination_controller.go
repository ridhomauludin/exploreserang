package controllers

import (
	"backend/config"
	"backend/helper"
	"backend/models"
	"backend/request"
	"backend/response"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"math"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/labstack/echo/v4"
	"gorm.io/gorm"
)

type CreateDestinationAssetsInput struct {
	DestinationID int                  `json:"destinationID"`
	Images        []string             `json:"images"`
	VideoContents []request.VideoInput `json:"video_contents"`
}

// CreateDestination godoc
// @Summary Create a new destination
// @Description Create a new destination and associate it with a city, images, and video contents
// @Tags Destinations
// @Accept json
// @Produce json
// @Param input body request.CreateDestinationInput true "Destination Input"
// @Success 200 {object} models.Destination
// @Failure 400 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /destination [post]
func CreateDestination(c echo.Context) error {
	contentType := c.Request().Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "multipart/form-data") {
		return createDestinationFromMultipart(c)
	}
	return createDestinationFromJSON(c)
}

func createDestinationFromJSON(c echo.Context) error {
	jsonBody := new(request.CreateDestinationInput)
	if err := json.NewDecoder(c.Request().Body).Decode(jsonBody); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Invalid JSON body"})
	}

	var city models.City
	if err := config.DB.Where("name = ?", jsonBody.City).First(&city).Error; err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "City not found"})
	}

	destination := models.Destination{
		Name:             jsonBody.Name,
		CityID:           city.ID,
		Position:         jsonBody.Position,
		Address:          jsonBody.Address,
		OperationalHours: jsonBody.OperationalHours,
		OperationalDays:  jsonBody.OperationalDays,
		TicketPrice:      jsonBody.TicketPrice,
		Category:         jsonBody.Category,
		Facilities:       jsonBody.Facilities,
		Description:      jsonBody.Description,
	}

	if err := config.DB.Create(&destination).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to create destination"})
	}

	for i := 0; i < len(jsonBody.Image); i++ {
		image := new(models.Image)
		image.DestinationID = destination.ID
		image.URL = jsonBody.Image[i]
		if err := config.DB.Create(image).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	for i := 0; i < len(jsonBody.Video); i++ {
		video := new(models.VideoContent)
		video.DestinationID = destination.ID
		video.URL = jsonBody.Video[i].Url
		video.Title = jsonBody.Video[i].Title
		video.Description = jsonBody.Video[i].Description
		if err := config.DB.Create(video).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	if err := config.DB.Preload("City").Preload("Images").Preload("VideoContents").First(&destination, destination.ID).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destination with related data"})
	}

	return c.JSON(http.StatusOK, destination)
}

func createDestinationFromMultipart(c echo.Context) error {
	name := strings.TrimSpace(c.FormValue("name"))
	cityName := strings.TrimSpace(c.FormValue("city"))

	if name == "" || cityName == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Name and city are required"})
	}

	var city models.City
	if err := config.DB.Where("name = ?", cityName).First(&city).Error; err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "City not found"})
	}

	ticketPrice := strings.TrimSpace(c.FormValue("ticket_price"))
	position, _ := strconv.ParseFloat(strings.TrimSpace(c.FormValue("position")), 64)

	destination := models.Destination{
		Name:             name,
		CityID:           city.ID,
		Position:         position,
		Address:          strings.TrimSpace(c.FormValue("address")),
		OperationalHours: strings.TrimSpace(c.FormValue("operational_hours")),
		OperationalDays:  strings.TrimSpace(c.FormValue("operational_days")),
		TicketPrice:      ticketPrice,
		Category:         strings.TrimSpace(c.FormValue("category")),
		Facilities:       strings.TrimSpace(c.FormValue("facilities")),
		Description:      strings.TrimSpace(c.FormValue("description")),
	}

	if err := config.DB.Create(&destination).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to create destination"})
	}

	if err := handleDestinationImagesUpload(c, destination.ID); err != nil {
		config.DB.Delete(&destination)
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to store destination images"})
	}

	if err := config.DB.Preload("City").Preload("Images").Preload("VideoContents").First(&destination, destination.ID).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destination with related data"})
	}

	return c.JSON(http.StatusOK, destination)
}

// UpdateDestination godoc
// @Summary Update a destination
// @Description Update destination details including city, images, and video contents
// @Tags Destinations
// @Accept json
// @Produce json
// @Param id path int true "Destination ID"
// @Param input body request.CreateDestinationInput true "Updated Destination Input"
// @Success 200 {object} map[string]string
// @Failure 400 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /destinations/{id} [put]
func UpdateDestination(c echo.Context) error {
	id := c.Param("id")
	destinationID, err := strconv.Atoi(id)
	if err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "ID destinasi tidak valid"})
	}

	contentType := c.Request().Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "multipart/form-data") {
		return updateDestinationFromMultipart(c, destinationID)
	}
	return updateDestinationFromJSON(c, destinationID)
}

func updateDestinationFromJSON(c echo.Context, destinationID int) error {
	jsonBody := new(request.CreateDestinationInput)
	if err := json.NewDecoder(c.Request().Body).Decode(jsonBody); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Invalid JSON body"})
	}

	var destination models.Destination
	if err := config.DB.First(&destination, destinationID).Error; err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"message": "Destinasi tidak ditemukan"})
	}

	var city models.City
	if err := config.DB.Where("name = ?", jsonBody.City).First(&city).Error; err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "City not found"})
	}

	destination.Name = jsonBody.Name
	destination.CityID = city.ID
	destination.Address = jsonBody.Address
	destination.OperationalHours = jsonBody.OperationalHours
	destination.OperationalDays = jsonBody.OperationalDays
	destination.TicketPrice = jsonBody.TicketPrice
	destination.Category = jsonBody.Category
	destination.Facilities = jsonBody.Facilities
	destination.Description = jsonBody.Description
	destination.Position = jsonBody.Position

	if err := config.DB.Save(&destination).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Gagal memperbarui destinasi"})
	}

	config.DB.Where("destination_id = ?", destination.ID).Delete(&models.Image{})
	config.DB.Where("destination_id = ?", destination.ID).Delete(&models.VideoContent{})

	for i := 0; i < len(jsonBody.Image); i++ {
		image := new(models.Image)
		image.DestinationID = destination.ID
		image.URL = jsonBody.Image[i]
		if err := config.DB.Create(image).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	for i := 0; i < len(jsonBody.Video); i++ {
		video := new(models.VideoContent)
		video.DestinationID = destination.ID
		video.URL = jsonBody.Video[i].Url
		video.Title = jsonBody.Video[i].Title
		video.Description = jsonBody.Video[i].Description
		if err := config.DB.Create(video).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	return c.JSON(http.StatusOK, map[string]string{"message": "Destinasi berhasil diperbarui"})
}

func updateDestinationFromMultipart(c echo.Context, destinationID int) error {
	var destination models.Destination
	if err := config.DB.First(&destination, destinationID).Error; err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"message": "Destinasi tidak ditemukan"})
	}

	name := strings.TrimSpace(c.FormValue("name"))
	cityName := strings.TrimSpace(c.FormValue("city"))

	if name == "" || cityName == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Name and city are required"})
	}

	var city models.City
	if err := config.DB.Where("name = ?", cityName).First(&city).Error; err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "City not found"})
	}

	ticketPrice := strings.TrimSpace(c.FormValue("ticket_price"))
	position, _ := strconv.ParseFloat(strings.TrimSpace(c.FormValue("position")), 64)

	destination.Name = name
	destination.CityID = city.ID
	destination.Address = strings.TrimSpace(c.FormValue("address"))
	destination.OperationalHours = strings.TrimSpace(c.FormValue("operational_hours"))
	destination.OperationalDays = strings.TrimSpace(c.FormValue("operational_days"))
	destination.TicketPrice = ticketPrice
	destination.Category = strings.TrimSpace(c.FormValue("category"))
	destination.Facilities = strings.TrimSpace(c.FormValue("facilities"))
	destination.Description = strings.TrimSpace(c.FormValue("description"))
	destination.Position = position

	if err := config.DB.Save(&destination).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Gagal memperbarui destinasi"})
	}

	// Only delete images if new images are being uploaded or image_links are provided
	form, _ := c.MultipartForm()
	hasNewImages := form != nil && (len(form.File["images"]) > 0 || len(form.Value["image_links"]) > 0)

	if hasNewImages {
		// Delete old images only when new images are provided
		config.DB.Where("destination_id = ?", destination.ID).Delete(&models.Image{})

		if err := handleDestinationImagesUpload(c, destination.ID); err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to store destination images"})
		}
	}

	// Note: Video contents are NOT deleted during destination edit
	// They should be managed separately through the content management page

	return c.JSON(http.StatusOK, map[string]string{"message": "Destinasi berhasil diperbarui"})
}

func handleDestinationImagesUpload(c echo.Context, destinationID uint) error {
	form, err := c.MultipartForm()
	if err != nil {
		return nil
	}

	if form == nil {
		return nil
	}

	if files, ok := form.File["images"]; ok {
		for _, file := range files {
			if file == nil || file.Size == 0 {
				continue
			}
			savedPath, err := saveUploadedFile(file)
			if err != nil {
				return err
			}

			image := models.Image{
				DestinationID: destinationID,
				URL:           savedPath,
			}
			if err := config.DB.Create(&image).Error; err != nil {
				return err
			}
		}
	}

	if links, ok := form.Value["image_links"]; ok {
		for _, link := range links {
			trimmed := strings.TrimSpace(link)
			if trimmed == "" {
				continue
			}
			image := models.Image{
				DestinationID: destinationID,
				URL:           trimmed,
			}
			if err := config.DB.Create(&image).Error; err != nil {
				return err
			}
		}
	}

	return nil
}

func saveUploadedFile(fileHeader *multipart.FileHeader) (string, error) {
	src, err := fileHeader.Open()
	if err != nil {
		return "", err
	}
	defer src.Close()

	destinationDir := filepath.Join("assets", "destinations")
	if err := os.MkdirAll(destinationDir, os.ModePerm); err != nil {
		return "", err
	}

	filename := fmt.Sprintf("%d-%s", time.Now().UnixNano(), sanitizeFilename(fileHeader.Filename))
	fullPath := filepath.Join(destinationDir, filename)

	dst, err := os.Create(fullPath)
	if err != nil {
		return "", err
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		return "", err
	}

	return filepath.ToSlash(fullPath), nil
}

func saveUploadedVideoFile(fileHeader *multipart.FileHeader) (string, error) {
	allowedExt := map[string]bool{
		".mp4":  true,
		".mov":  true,
		".webm": true,
	}

	ext := strings.ToLower(filepath.Ext(fileHeader.Filename))
	if !allowedExt[ext] {
		return "", fmt.Errorf("unsupported video format: %s", ext)
	}

	src, err := fileHeader.Open()
	if err != nil {
		return "", err
	}
	defer src.Close()

	videoDir := filepath.Join("assets", "videos")
	if err := os.MkdirAll(videoDir, os.ModePerm); err != nil {
		return "", err
	}

	filename := fmt.Sprintf("%d-%s", time.Now().UnixNano(), sanitizeFilename(fileHeader.Filename))
	fullPath := filepath.Join(videoDir, filename)

	dst, err := os.Create(fullPath)
	if err != nil {
		return "", err
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		return "", err
	}

	return filepath.ToSlash(fullPath), nil
}

func sanitizeFilename(name string) string {
	base := filepath.Base(name)
	base = strings.ReplaceAll(base, " ", "_")
	invalidChars := `<>:"/\|?*`
	builder := strings.Builder{}
	for _, r := range base {
		if strings.ContainsRune(invalidChars, r) {
			continue
		}
		builder.WriteRune(r)
	}
	result := builder.String()
	if result == "" {
		result = fmt.Sprintf("file-%d", time.Now().UnixNano())
	}
	return result
}

// DeleteDestination godoc
// @Summary Delete a destination
// @Description Delete a destination and its associated images and video contents
// @Tags Destinations
// @Accept json
// @Produce json
// @Param id path int true "Destination ID"
// @Success 200 {object} map[string]string
// @Failure 400 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /destinations/{id} [delete]
// Fungsi untuk menghapus destinasi berdasarkan ID
func DeleteDestination(c echo.Context) error {
	// Retrieve the destination ID from the URL parameter
	id := c.Param("id")
	destinationID, err := strconv.Atoi(id)
	if err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Invalid destination ID"})
	}

	// Find the destination by ID, including its related entities
	var destination models.Destination
	if err := config.DB.Preload("Images").Preload("VideoContents").First(&destination, destinationID).Error; err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"message": "Destination not found"})
	}

	// Start a transaction to ensure atomicity
	tx := config.DB.Begin()

	// Delete related Images
	if err := tx.Where("destination_id = ?", destination.ID).Delete(&destination.Images).Error; err != nil {
		tx.Rollback()
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete related images"})
	}

	// Delete related VideoContents
	if err := tx.Where("destination_id = ?", destination.ID).Delete(&destination.VideoContents).Error; err != nil {
		tx.Rollback()
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete related video contents"})
	}

	// Delete the destination
	if err := tx.Delete(&destination).Error; err != nil {
		tx.Rollback()
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete destination"})
	}

	// Commit the transaction
	tx.Commit()

	return c.JSON(http.StatusOK, map[string]string{"message": "Destination and related data successfully deleted"})
}

// GetAllDestinations godoc
// @Summary Get all destinations
// @Description Fetch a list of destinations with filters like name, city, category, and sort order
// @Tags Destinations
// @Accept json
// @Produce json
// @Param name query string false "Filter by destination name"
// @Param city query string false "Filter by city name"
// @Param category query string false "Filter by category"
// @Param sort query string false "Sort order (newest, oldest)"
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]string
// @Router /destinations [get]
func GetAllDestinations(c echo.Context) error {
	var destinations []models.Destination
	var destinationResponses []response.DestinationResponse

	queryName := c.QueryParam("name")
	queryCityName := c.QueryParam("city")
	querySort := c.QueryParam("sort")
	queryCategory := c.QueryParam("category")

	query := config.DB.
		Preload("City").
		Preload("Images").
		Preload("VideoContents")

	if queryName != "" {
		query = query.Where("name LIKE ?", "%"+queryName+"%")
	}

	if queryCityName != "" {
		var city models.City
		if err := config.DB.Where("name = ?", queryCityName).First(&city).Error; err != nil {
			return c.JSON(http.StatusBadRequest, map[string]string{"message": "Origin City not found"})
		}
		query = query.Where("city_id = ?", city.ID)
	}

	if queryCategory != "" {
		// Case-insensitive category matching
		query = query.Where("UPPER(category) = UPPER(?)", queryCategory)
	}

	// Handle sorting - default to newest if no sort specified
	switch querySort {
	case "oldest":
		query = query.Order("created_at ASC")
	case "newest":
		query = query.Order("created_at DESC")
	case "rating":
		// For rating sort, we need a subquery to get average ratings
		query = query.
			Select("destinations.*, COALESCE((SELECT AVG(rating) FROM reviews WHERE reviews.destination_id = destinations.id), 0) as avg_rating").
			Order("avg_rating DESC")
	default:
		query = query.Order("created_at DESC")
	}

	err := query.Find(&destinations).Error
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destinations"})
	}

	for _, dest := range destinations {
		var facilitiesArray []string
		if dest.Facilities != "" {
			facilitiesArray = make([]string, 0)
			for _, facility := range strings.Split(dest.Facilities, ",") {
				facilitiesArray = append(facilitiesArray, strings.TrimSpace(facility))
			}
		}

		// Calculate average rating and review count for this destination
		averageRating, reviewCount, _ := calculateReviewStats(dest.ID)

		destinationResponse := response.DestinationResponse{
			ID:               dest.ID,
			Name:             dest.Name,
			City:             response.City{ID: dest.City.ID, Name: dest.City.Name},
			Position:         dest.Position,
			Address:          dest.Address,
			OperationalHours: dest.OperationalHours,
			OperationalDays:  dest.OperationalDays,
			TicketPrice:      dest.TicketPrice,
			Category:         dest.Category,
			Description:      dest.Description,
			Facilities:       facilitiesArray,
			CreatedAt:        dest.CreatedAt,
			Images:           convertImagesToResponse(dest.Images),
			VideoContents:    convertVideosToResponse(dest.VideoContents),
			ReviewCount:      reviewCount,
		}

		if reviewCount > 0 {
			avg := averageRating
			destinationResponse.AverageRating = &avg
		}

		destinationResponses = append(destinationResponses, destinationResponse)
	}

	// In-memory sort for price to avoid DB function compatibility issues
	if querySort == "price_high" || querySort == "price_low" {
		sort.Slice(destinationResponses, func(i, j int) bool {
			priceI := parseTicketPrice(destinationResponses[i].TicketPrice)
			priceJ := parseTicketPrice(destinationResponses[j].TicketPrice)
			if querySort == "price_high" {
				return priceI > priceJ
			}
			return priceI < priceJ
		})
	}

	// Return the response with the destinations
	return c.JSON(http.StatusOK, map[string]interface{}{
		"message":      "Destinations fetched successfully",
		"destinations": destinationResponses,
	})
}

// GetDetailDestination godoc
// @Summary Get destination details
// @Description Fetch detailed information of a destination including city, images, and video contents
// @Tags Destinations
// @Accept json
// @Produce json
// @Param id path int true "Destination ID"
// @Success 200 {object} map[string]interface{}
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /destinations/{id} [get]
func GetDetailDestination(c echo.Context) error {
	var destination models.Destination
	var destinationResponse response.DestinationResponse

	id := c.Param("id")

	// Fetch the destination details with related data
	err := config.DB.
		Preload("City").
		Preload("Images").
		Preload("VideoContents").
		Preload("Reviews", func(db *gorm.DB) *gorm.DB {
			return db.Order("created_at DESC").Preload("User")
		}).
		First(&destination, "id = ?", id).Error

	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.JSON(http.StatusNotFound, map[string]string{"message": "Destination not found"})
		}
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destination details"})
	}

	// Convert Facilities field to an array of strings and trim spaces
	var facilitiesArray []string
	if destination.Facilities != "" {
		// Split the Facilities string and trim spaces for each element
		facilitiesArray = make([]string, 0)
		for _, facility := range strings.Split(destination.Facilities, ",") {
			facilitiesArray = append(facilitiesArray, strings.TrimSpace(facility))
		}
	}

	averageRating, reviewCount, err := calculateReviewStats(destination.ID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to calculate review statistics"})
	}

	reviewResponses := convertReviewsToResponse(destination.Reviews)

	// Populate the response struct with the destination details
	destinationResponse = response.DestinationResponse{
		ID:               destination.ID,
		Name:             destination.Name,
		City:             response.City{ID: destination.City.ID, Name: destination.City.Name},
		Position:         destination.Position,
		Address:          destination.Address,
		OperationalHours: destination.OperationalHours,
		OperationalDays:  destination.OperationalDays,
		TicketPrice:      destination.TicketPrice,
		Category:         destination.Category,
		Description:      destination.Description,
		Facilities:       facilitiesArray, // Facilities as array of strings
		CreatedAt:        destination.CreatedAt,
		Images:           convertImagesToResponse(destination.Images),
		VideoContents:    convertVideosToResponse(destination.VideoContents),
		ReviewCount:      reviewCount,
		Reviews:          reviewResponses,
	}

	if reviewCount > 0 {
		avg := averageRating
		destinationResponse.AverageRating = &avg
	}

	// Return the response
	return c.JSON(http.StatusOK, map[string]interface{}{
		"message":     "Destination details fetched successfully",
		"destination": destinationResponse,
	})
}

// GetMostViewedVideoContent godoc
// @Summary Get most viewed video content
// @Description Fetch destinations ranked by the number of video views
// @Tags Destinations
// @Accept json
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]string
// @Router /destinations/most-viewed-videos [get]
func GetMostViewedVideoContent(c echo.Context) error {
	var results []struct {
		ID          uint   `json:"id"`
		Name        string `json:"name"`
		Address     string `json:"address"`
		Description string `json:"description"`
		ViewCount   int64  `json:"view_count"`
	}

	// Query to join Destination with VideoContentView and calculate view counts
	err := config.DB.Table("destinations").
		Select("destinations.id, destinations.name, destinations.address, destinations.description, COUNT(video_content_views.id) as view_count").
		Joins("LEFT JOIN video_content_views ON destinations.id = video_content_views.destination_id").
		Group("destinations.id").
		Order("view_count DESC").
		Scan(&results).Error
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch data"})
	}

	// Convert the result to a format similar to DestinationResponse
	var responseResults []map[string]interface{}
	for _, result := range results {
		var videos []models.VideoContent
		_ = config.DB.
			Find(&videos, "destination_id = ?", result.ID)

		responseResults = append(responseResults, map[string]interface{}{
			"id":          result.ID,
			"name":        result.Name,
			"address":     result.Address,
			"description": result.Description,
			"view_count":  result.ViewCount,
			"videos":      videos,
		})
	}

	// Return the result as JSON
	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Destinations with view count fetched successfully",
		"data":    responseResults,
	})
}

func convertImagesToResponse(images []models.Image) []response.Image {
	var imageResponses []response.Image
	for _, img := range images {
		imageResponses = append(imageResponses, response.Image{
			DestinationID: img.DestinationID,
			URL:           img.URL,
		})
	}
	return imageResponses
}

func convertVideosToResponse(videos []models.VideoContent) []response.VideoContent {
	var videoResponses []response.VideoContent
	for _, video := range videos {
		url := normalizeMediaURL(video.URL)
		videoResponses = append(videoResponses, response.VideoContent{
			ID:            video.ID,
			DestinationID: video.DestinationID,
			Title:         video.Title,
			URL:           url,
			Description:   video.Description,
		})
	}
	return videoResponses
}

func buildDestinationResponse(dest models.Destination) response.DestinationResponse {
	var facilitiesArray []string
	if dest.Facilities != "" {
		splitted := strings.Split(dest.Facilities, ",")
		facilitiesArray = make([]string, 0, len(splitted))
		for _, facility := range splitted {
			trimmed := strings.TrimSpace(facility)
			if trimmed != "" {
				facilitiesArray = append(facilitiesArray, trimmed)
			}
		}
	}

	return response.DestinationResponse{
		ID:               dest.ID,
		Name:             dest.Name,
		City:             response.City{ID: dest.City.ID, Name: dest.City.Name},
		Position:         dest.Position,
		Address:          dest.Address,
		OperationalHours: dest.OperationalHours,
		OperationalDays:  dest.OperationalDays,
		TicketPrice:      dest.TicketPrice,
		Category:         dest.Category,
		Description:      dest.Description,
		Facilities:       facilitiesArray,
		CreatedAt:        dest.CreatedAt,
		Images:           convertImagesToResponse(dest.Images),
		VideoContents:    convertVideosToResponse(dest.VideoContents),
	}
}

// GetPersonalizedDestinationByUser godoc
// @Summary Get personalized destinations for a user
// @Description Fetch destinations based on the user's preferences and categories
// @Tags Destinations
// @Accept json
// @Produce json
// @Param user_id query string true "User ID"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]interface{}
// @Failure 401 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destinations/personalized [get]
func GetPersonalizedDestinationByUser(c echo.Context) error {
	userID := c.QueryParam("user_id")

	var user models.User
	result := config.DB.First(&user, "id = ?", userID)
	if result.Error != nil || user.ID == 0 {
		response := helper.APIResponse("User not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	destinations, err := buildPersonalizedRecommendations(user, 10)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destinations"})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Destinations fetched successfully",
		"data":    destinations,
	})
}

// GetNearbyDestinations godoc
// @Summary Get nearby destinations for a user
// @Description Fetch destinations sorted by distance from the user's registered city
// @Tags Destinations
// @Accept json
// @Produce json
// @Param user_id query string true "User ID"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]interface{}
// @Failure 401 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destination/nearby [get]
func GetNearbyDestinations(c echo.Context) error {
	userID := c.QueryParam("user_id")
	if userID == "" {
		response := helper.APIResponse("user_id is required", http.StatusBadRequest, "error", nil)
		return c.JSON(http.StatusBadRequest, response)
	}

	var user models.User
	result := config.DB.First(&user, "id = ?", userID)
	if result.Error != nil || user.ID == 0 {
		response := helper.APIResponse("User not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	if strings.TrimSpace(user.City) == "" {
		response := helper.APIResponse("User city is not set", http.StatusBadRequest, "error", nil)
		return c.JSON(http.StatusBadRequest, response)
	}

	responseData, err := buildNearbyRecommendations(user, 10)
	if err != nil {
		switch {
		case errors.Is(err, errUserCityNotFound):
			return c.JSON(http.StatusOK, map[string]interface{}{
				"message": "User city not found. Nearby destinations unavailable.",
				"data":    []response.DestinationResponse{},
			})
		case errors.Is(err, errInvalidCityCoordinates):
			return c.JSON(http.StatusOK, map[string]interface{}{
				"message": "Invalid coordinates for user city. Nearby destinations unavailable.",
				"data":    []response.DestinationResponse{},
			})
		default:
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch destinations"})
		}
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Nearby destinations fetched successfully",
		"data":    responseData,
	})
}

// GetPopularDestinations godoc
// @Summary Get popular destinations
// @Description Fetch destinations sorted by view count (descending)
// @Tags Destinations
// @Accept json
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destination/popular [get]
func GetPopularDestinations(c echo.Context) error {
	popularDestinations, err := buildPopularRecommendations(10)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch popular destinations"})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Popular destinations fetched successfully",
		"data":    popularDestinations,
	})
}

// GetAIRecommendations godoc
// @Summary Get aggregated recommendations for AI assistant
// @Description Provide personalized, nearby, and popular destinations for AI-based responses
// @Tags Destinations
// @Accept json
// @Produce json
// @Param user_id query string true "User ID"
// @Success 200 {object} helper.Response
// @Failure 400 {object} helper.Response
// @Failure 401 {object} helper.Response
// @Failure 500 {object} helper.Response
// @Router /destination/ai/recommendations [get]
func GetAIRecommendations(c echo.Context) error {
	userID := c.QueryParam("user_id")
	if userID == "" {
		response := helper.APIResponse("user_id is required", http.StatusBadRequest, "error", nil)
		return c.JSON(http.StatusBadRequest, response)
	}

	var user models.User
	result := config.DB.First(&user, "id = ?", userID)
	if result.Error != nil || user.ID == 0 {
		response := helper.APIResponse("User not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	personalized, err := buildPersonalizedRecommendations(user, 6)
	if err != nil {
		response := helper.APIResponse("Failed to prepare personalized recommendations", http.StatusInternalServerError, "error", nil)
		return c.JSON(http.StatusInternalServerError, response)
	}

	nearby, err := buildNearbyRecommendations(user, 6)
	if err != nil {
		if errors.Is(err, errUserCityNotFound) || errors.Is(err, errInvalidCityCoordinates) {
			log.Printf("skipping nearby recommendations for user %s: %v", userID, err)
			nearby = []response.DestinationResponse{}
		} else {
			response := helper.APIResponse("Failed to prepare nearby recommendations", http.StatusInternalServerError, "error", nil)
			return c.JSON(http.StatusInternalServerError, response)
		}
	}

	popular, err := buildPopularRecommendations(6)
	if err != nil {
		response := helper.APIResponse("Failed to prepare popular recommendations", http.StatusInternalServerError, "error", nil)
		return c.JSON(http.StatusInternalServerError, response)
	}

	data := map[string]interface{}{
		"personalized": personalized,
		"nearby":       nearby,
		"popular":      popular,
	}

	response := helper.APIResponse("AI recommendations fetched successfully", http.StatusOK, "success", data)
	return c.JSON(http.StatusOK, response)
}

var (
	errUserCityNotFound       = errors.New("user city not found")
	errInvalidCityCoordinates = errors.New("invalid city coordinates")
)

func buildPersonalizedRecommendations(user models.User, limit int) ([]response.DestinationResponse, error) {
	categories := normalizeCategories(user.Category)
	if len(categories) == 0 {
		return []response.DestinationResponse{}, nil
	}

	var destinations []models.Destination
	if err := config.DB.
		Preload("City").
		Preload("Images").
		Preload("VideoContents").
		Where("UPPER(category) IN ?", categories).
		Order("created_at DESC").
		Limit(limit).
		Find(&destinations).Error; err != nil {
		return nil, err
	}

	return convertDestinationsToResponses(destinations), nil
}

func buildNearbyRecommendations(user models.User, limit int) ([]response.DestinationResponse, error) {
	if strings.TrimSpace(user.City) == "" {
		return []response.DestinationResponse{}, nil
	}

	var originCity models.City
	loweredCity := strings.ToLower(strings.TrimSpace(user.City))
	if err := config.DB.Where("LOWER(name) = ?", loweredCity).First(&originCity).Error; err != nil {
		return nil, errUserCityNotFound
	}

	userLat, err := strconv.ParseFloat(originCity.Lat, 64)
	if err != nil {
		return nil, errInvalidCityCoordinates
	}

	userLong, err := strconv.ParseFloat(originCity.Long, 64)
	if err != nil {
		return nil, errInvalidCityCoordinates
	}

	var destinations []models.Destination
	if err := config.DB.
		Preload("City").
		Preload("Images").
		Preload("VideoContents").
		Find(&destinations).Error; err != nil {
		return nil, err
	}

	type destinationWithDistance struct {
		distance float64
		data     response.DestinationResponse
	}

	destinationsWithDistance := make([]destinationWithDistance, 0, len(destinations))
	for _, dest := range destinations {
		if dest.City.ID == 0 {
			continue
		}

		destLat, err := strconv.ParseFloat(dest.City.Lat, 64)
		if err != nil {
			continue
		}

		destLong, err := strconv.ParseFloat(dest.City.Long, 64)
		if err != nil {
			continue
		}

		distance := helper.Haversine(userLat, userLong, destLat, destLong)
		distanceRounded := math.Round(distance*100) / 100

		destResponse := buildDestinationResponse(dest)
		distanceCopy := distanceRounded
		destResponse.DistanceKm = &distanceCopy

		destinationsWithDistance = append(destinationsWithDistance, destinationWithDistance{
			distance: distanceRounded,
			data:     destResponse,
		})
	}

	sort.Slice(destinationsWithDistance, func(i, j int) bool {
		return destinationsWithDistance[i].distance < destinationsWithDistance[j].distance
	})

	if limit <= 0 {
		limit = 10
	}

	responses := make([]response.DestinationResponse, 0, min(limit, len(destinationsWithDistance)))
	for _, item := range destinationsWithDistance {
		responses = append(responses, item.data)
		if len(responses) >= limit {
			break
		}
	}

	return responses, nil
}

func buildPopularRecommendations(limit int) ([]response.DestinationResponse, error) {
	if limit <= 0 {
		limit = 10
	}

	type destinationView struct {
		ID        uint  `json:"id"`
		ViewCount int64 `json:"view_count"`
	}

	var destinationViews []destinationView

	if err := config.DB.
		Table("destinations").
		Select("destinations.id as id, COUNT(video_content_views.id) as view_count").
		Joins("LEFT JOIN video_contents ON destinations.id = video_contents.destination_id").
		Joins("LEFT JOIN video_content_views ON video_contents.id = video_content_views.video_content_id").
		Group("destinations.id").
		Order("view_count DESC").
		Limit(limit).
		Scan(&destinationViews).Error; err != nil {
		return nil, err
	}

	responses := make([]response.DestinationResponse, 0, len(destinationViews))
	for _, destinationView := range destinationViews {
		var dest models.Destination
		if err := config.DB.
			Preload("City").
			Preload("Images").
			Preload("VideoContents").
			First(&dest, "id = ?", destinationView.ID).Error; err != nil {
			continue
		}

		destResponse := buildDestinationResponse(dest)
		viewCount := destinationView.ViewCount
		destResponse.ViewCount = &viewCount
		responses = append(responses, destResponse)
	}

	return responses, nil
}

func convertDestinationsToResponses(destinations []models.Destination) []response.DestinationResponse {
	responses := make([]response.DestinationResponse, 0, len(destinations))
	for _, dest := range destinations {
		responses = append(responses, buildDestinationResponse(dest))
	}
	return responses
}

func normalizeMediaURL(url string) string {
	trimmed := strings.TrimSpace(url)
	if trimmed == "" {
		return ""
	}
	if strings.HasPrefix(trimmed, "http://") || strings.HasPrefix(trimmed, "https://") {
		return trimmed
	}
	base := strings.TrimSuffix(os.Getenv("APP_BASE"), "/")
	if base == "" {
		return trimmed
	}
	return fmt.Sprintf("%s/%s", base, strings.TrimPrefix(trimmed, "/"))
}

func normalizeCategories(categoryInput string) []string {
	rawCategories := strings.Split(categoryInput, ",")
	categories := make([]string, 0, len(rawCategories))
	for _, category := range rawCategories {
		normalized := strings.ToUpper(strings.TrimSpace(category))
		if normalized != "" {
			categories = append(categories, normalized)
		}
	}
	return categories
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

// parseTicketPrice extracts a numeric value from the ticket_price string.
// It supports values like "15000", "Rp 15.000", or ranges like "15000 - 35000".
// For ranges, it uses the lower bound so ordering is consistent.
func parseTicketPrice(price string) int {
	price = strings.TrimSpace(price)
	if price == "" {
		return 0
	}

	lowerBound := price
	if strings.Contains(price, "-") {
		parts := strings.Split(price, "-")
		if len(parts) > 0 {
			lowerBound = strings.TrimSpace(parts[0])
		}
	}

	var builder strings.Builder
	for _, r := range lowerBound {
		if r >= '0' && r <= '9' {
			builder.WriteRune(r)
		}
	}

	if builder.Len() == 0 {
		return 0
	}

	value, err := strconv.Atoi(builder.String())
	if err != nil {
		return 0
	}
	return value
}

// CreateDestinationAssetsHandler godoc
// @Summary Create assets (images and videos) for a destination
// @Description Upload images and videos to a destination
// @Tags Destinations
// @Accept json
// @Produce json
// @Param input body CreateDestinationAssetsInput true "Create Destination Assets"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]interface{}
// @Failure 401 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /destinations/assets [post]
func CreateDestinationAssetsHandler(c echo.Context) error {
	contentType := c.Request().Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "multipart/form-data") {
		return createDestinationAssetsFromMultipart(c)
	}

	var input CreateDestinationAssetsInput

	// Bind input
	if err := c.Bind(&input); err != nil {
		response := helper.APIResponse("Invalid request", http.StatusBadRequest, "error", nil)
		return c.JSON(http.StatusBadRequest, response)
	}

	var destination models.Destination
	result := config.DB.First(&destination, "id = ?", input.DestinationID)
	if result.Error != nil || destination.ID == 0 {
		response := helper.APIResponse("Destination not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	for i := 0; i < len(input.Images); i++ {
		image := new(models.Image)
		image.DestinationID = destination.ID
		image.URL = input.Images[i]
		if err := config.DB.Create(image).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	//video
	for i := 0; i < len(input.VideoContents); i++ {
		video := new(models.VideoContent)
		video.DestinationID = destination.ID
		video.URL = input.VideoContents[i].Url
		video.Title = input.VideoContents[i].Title
		video.Description = input.VideoContents[i].Description
		if err := config.DB.Create(video).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	response := helper.APIResponse("Create Destination Assets success", http.StatusOK, "success", destination)
	return c.JSON(http.StatusOK, response)
}

func createDestinationAssetsFromMultipart(c echo.Context) error {
	destIDStr := strings.TrimSpace(c.FormValue("destinationID"))
	destinationID, err := strconv.Atoi(destIDStr)
	if err != nil || destinationID == 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Invalid destination ID"})
	}

	var destination models.Destination
	result := config.DB.First(&destination, "id = ?", destinationID)
	if result.Error != nil || destination.ID == 0 {
		response := helper.APIResponse("Destination not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	title := strings.TrimSpace(c.FormValue("title"))
	description := strings.TrimSpace(c.FormValue("description"))
	videoURL := strings.TrimSpace(c.FormValue("video_url"))

	createdVideos := make([]models.VideoContent, 0)

	form, _ := c.MultipartForm()
	if form != nil {
		if files, ok := form.File["video_file"]; ok {
			for _, file := range files {
				if file == nil || file.Size == 0 {
					continue
				}
				savedPath, err := saveUploadedVideoFile(file)
				if err != nil {
					return c.JSON(http.StatusBadRequest, map[string]string{"message": err.Error()})
				}

				video := models.VideoContent{
					DestinationID: destination.ID,
					URL:           savedPath,
					Title:         title,
					Description:   description,
				}
				if err := config.DB.Create(&video).Error; err != nil {
					return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add video"})
				}
				createdVideos = append(createdVideos, video)
			}
		}
	}

	if videoURL != "" {
		video := models.VideoContent{
			DestinationID: destination.ID,
			URL:           videoURL,
			Title:         title,
			Description:   description,
		}
		if err := config.DB.Create(&video).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add video"})
		}
		createdVideos = append(createdVideos, video)
	}

	if len(createdVideos) == 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "No video provided"})
	}

	response := helper.APIResponse("Create Destination Assets success", http.StatusOK, "success", map[string]interface{}{
		"videos": createdVideos,
	})
	return c.JSON(http.StatusOK, response)
}

// GetAllVideoContents godoc
// @Summary Get all video contents
// @Description Fetch all video contents stored in the system
// @Tags Video
// @Accept json
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]interface{}
// @Router /videos [get]
func GetAllVideoContents(c echo.Context) error {
	var videos []models.VideoContent

	err := config.DB.Find(&videos).Error
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to fetch videos"})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Video Contents fetched successfully",
		"videos":  convertVideosToResponse(videos),
	})
}

// DeleteVideoContent removes a single video content entry by its ID
func DeleteVideoContent(c echo.Context) error {
	idParam := c.Param("id")
	videoID, err := strconv.Atoi(idParam)
	if err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"message": "Invalid video content ID"})
	}

	var video models.VideoContent
	if err := config.DB.First(&video, videoID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.JSON(http.StatusNotFound, map[string]string{"message": "Video content not found"})
		}
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to find video content"})
	}

	if err := config.DB.Delete(&video).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete video content"})
	}

	return c.JSON(http.StatusOK, map[string]string{"message": "Video content deleted successfully"})
}

func UpdateDestinationAssetsHandler(c echo.Context) error {
	var input CreateDestinationAssetsInput

	// Bind input
	if err := c.Bind(&input); err != nil {
		response := helper.APIResponse("Invalid request", http.StatusBadRequest, "error", nil)
		return c.JSON(http.StatusBadRequest, response)
	}

	var destination models.Destination
	result := config.DB.First(&destination, "id = ?", input.DestinationID)
	if result.Error != nil || destination.ID == 0 {
		response := helper.APIResponse("Destination not found", http.StatusUnauthorized, "error", nil)
		return c.JSON(http.StatusUnauthorized, response)
	}

	// Start a transaction to ensure atomicity
	tx := config.DB.Begin()

	// Delete related Images
	if err := tx.Where("destination_id = ?", destination.ID).Delete(&destination.Images).Error; err != nil {
		tx.Rollback()
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete related images"})
	}

	// Delete related VideoContents
	if err := tx.Where("destination_id = ?", destination.ID).Delete(&destination.VideoContents).Error; err != nil {
		tx.Rollback()
		return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to delete related video contents"})
	}

	tx.Commit()

	for i := 0; i < len(input.Images); i++ {
		image := new(models.Image)
		image.DestinationID = destination.ID
		image.URL = input.Images[i]
		if err := config.DB.Create(image).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	//video
	for i := 0; i < len(input.VideoContents); i++ {
		video := new(models.VideoContent)
		video.DestinationID = destination.ID
		video.URL = input.VideoContents[i].Url
		video.Title = input.VideoContents[i].Title
		video.Description = input.VideoContents[i].Description
		if err := config.DB.Create(video).Error; err != nil {
			return c.JSON(http.StatusInternalServerError, map[string]string{"message": "Failed to add image"})
		}
	}

	response := helper.APIResponse("Create Destination Assets success", http.StatusOK, "success", destination)
	return c.JSON(http.StatusOK, response)
}
