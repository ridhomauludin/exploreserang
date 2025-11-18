package routes

import (
	"backend/controllers"
	"backend/middlewares"
	"github.com/labstack/echo/v4"
)

func InitRoutes(e *echo.Echo) {
	dashboardGroup := e.Group("/dashboard", middlewares.AdminOnly)
	dashboardGroup.GET("/count-data", controllers.GetDashboardDataHandler)
	dashboardGroup.GET("/graphic", controllers.GetDashboardGraphicDataHandler)
	dashboardGroup.GET("/destination-stats", controllers.GetDestinationStatsHandler)

	userGroup := e.Group("/user", middlewares.AuthorizedAccess)
	userGroup.GET("", controllers.GetAllUserHandler)
	userGroup.POST("/category", controllers.CreateUserCategoryHandler)
	userGroup.GET("/:id", controllers.GetDetailUserHandler)
	userGroup.PUT("/change-password/:id", controllers.ChangePasswordHandler)
	userGroup.PUT("/:id", controllers.EditUserHandler)
	userGroup.DELETE("/:id", controllers.DeleteUser)

	e.POST("/register", controllers.RegisterHandler)
	e.POST("/login", controllers.LoginHandler)
	e.GET("/logout", controllers.LogoutHandler)
	e.POST("/forgot-password", controllers.ForgotPasswordHandler)

	destinationGroup := e.Group("/destination", middlewares.AuthorizedAccess)
	destinationGroup.GET("", controllers.GetAllDestinations)
	destinationGroup.GET("/personalized", controllers.GetPersonalizedDestinationByUser)
	destinationGroup.GET("/nearby", controllers.GetNearbyDestinations)
	destinationGroup.GET("/popular", controllers.GetPopularDestinations)
	destinationGroup.GET("/ai/recommendations", controllers.GetAIRecommendations)
	destinationGroup.GET("/:id/reviews", controllers.GetReviewsByDestination)
	destinationGroup.GET("/:id", controllers.GetDetailDestination)
	destinationGroup.POST("/:id/reviews", controllers.CreateOrUpdateReview)

	destinationVideoContentGroup := e.Group("/video-content")
	destinationVideoContentGroup.GET("", controllers.GetAllVideoContents)
	destinationVideoContentGroup.GET("/most", controllers.GetMostViewedVideoContent)
	destinationVideoContentGroup.DELETE("/:id", controllers.DeleteVideoContent, middlewares.AdminOnly)

	e.POST("/city", controllers.CreateCity)
	e.GET("/city", controllers.GetCity)

	e.POST("/chat", controllers.ChatHandler)

	destinationGroup.POST("", controllers.CreateDestination, middlewares.AdminOnly)
	destinationGroup.POST("/assets", controllers.CreateDestinationAssetsHandler, middlewares.AdminOnly)
	destinationGroup.PUT("/assets", controllers.UpdateDestinationAssetsHandler)
	destinationGroup.PUT("/:id", controllers.UpdateDestination, middlewares.AdminOnly)
	destinationGroup.DELETE("/:id", controllers.DeleteDestination, middlewares.AdminOnly)

}
