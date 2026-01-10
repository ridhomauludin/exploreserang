package controllers_test

import (
	"backend/config"
	"backend/controllers"
	"backend/models"
	"backend/request"
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v4"
	"github.com/stretchr/testify/assert"
)

func TestCreateDestinationReturnsCity(t *testing.T) {
	config.TestInitDB()

	// Seed a city the destination can reference
	city := models.City{
		Name: "Testopolis",
		Lat:  "-6.2000",
		Long: "106.8167",
	}
	if err := config.DB.Create(&city).Error; err != nil {
		t.Fatalf("failed to seed city: %v", err)
	}

	e := echo.New()

	input := request.CreateDestinationInput{
		Name:        "Monas",
		City:        city.Name,
		Position:    0,
		Address:     "Central Jakarta",
		Category:    "Landmark",
		Description: "National Monument",
	}

	body, err := json.Marshal(input)
	if err != nil {
		t.Fatalf("failed to marshal input: %v", err)
	}

	req := httptest.NewRequest(http.MethodPost, "/destination", bytes.NewReader(body))
	req.Header.Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
	rec := httptest.NewRecorder()
	c := e.NewContext(req, rec)

	err = controllers.CreateDestination(c)
	assert.NoError(t, err)
	assert.Equal(t, http.StatusOK, rec.Code)

	var destination models.Destination
	if decodeErr := json.Unmarshal(rec.Body.Bytes(), &destination); decodeErr != nil {
		t.Fatalf("failed to decode response: %v", decodeErr)
	}

	assert.Equal(t, city.ID, destination.CityID)
	assert.Equal(t, city.Name, destination.City.Name)
	assert.Equal(t, input.Name, destination.Name)
}
