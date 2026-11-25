package routes

import (
	"fmt"
	"os"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
	"rbbuildings.co.uk/crm/commons"
	authControllers "rbbuildings.co.uk/crm/domain/auth/controllers"
	customerControllers "rbbuildings.co.uk/crm/domain/customer/controllers"
	materialControllers "rbbuildings.co.uk/crm/domain/material-prices/controllers"
	quotationControllers "rbbuildings.co.uk/crm/domain/quotation/controllers"
	"rbbuildings.co.uk/crm/integrations"
	"rbbuildings.co.uk/crm/pkg/middleware"
)

func Routes() (*gin.Engine, error) {
	if os.Getenv("ENVIRONMENT") == "production" {
		gin.SetMode(gin.ReleaseMode)
	} else {
		gin.SetMode(gin.DebugMode)
	}

	r := gin.Default()

	r.Use(static.Serve("./templates/*", static.LocalFile("./templates/*", false)))

	_, err := integrations.SetupSentry(os.Getenv("SENTRY_KEY"), 1.0)
	if err != nil {
		return nil, fmt.Errorf("setup sentry: %w", err)
	}

	r.Use(gin.Recovery(), middleware.RequestTimeout, middleware.CORSMiddleware())

	r.NoRoute(commons.RouteNotFound)

	// Public routes
	r.GET("/ping", commons.Health)
	r.POST("/v1/create-quotation", quotationControllers.CreateQuotation)

	auth := r.Group("/auth")
	{
		auth.POST("/login", authControllers.Login)
		auth.POST("/register", authControllers.RegisterUser)
		auth.POST("/set-password", authControllers.SetPassword)
		auth.POST("/reset-password", authControllers.ResetPassword)
		auth.GET("/refresh", authControllers.RefreshAccessToken)
		auth.POST("/logout", authControllers.LogoutUser)
	}

	v1 := r.Group("/v1", middleware.AuthorizeJWT())
	{

		profile := v1.Group("profile")
		{
			profile.GET("", authControllers.Profile)
			profile.PATCH("", authControllers.EditProfile)
		}

		users := v1.Group("/users", middleware.ValidateAdminPermissions())
		{
			users.POST("invite", authControllers.InviteUser)
			users.GET("", authControllers.FetchUsers)
			users.GET(":number", authControllers.FetchUserDetails)
			users.PATCH(":number", authControllers.EditUserDetails)
			users.DELETE(":number", authControllers.DeleteUser)
		}

		customers := v1.Group("/customers")
		{
			customers.POST("", customerControllers.CreateCustomer)
			customers.GET("", customerControllers.FetchAllCustomers)
			customers.GET("search", customerControllers.SearchCustomerByName)
			customers.GET(":number", customerControllers.FetchCustomerByNumber)
			customers.PATCH(":number", customerControllers.UpdateCustomer)
			customers.DELETE(":number", customerControllers.DeleteCustomer)
		}

		materials := v1.Group("/material-prices")
		{
			materials.POST("", materialControllers.CreateMaterialPrice)
			materials.GET("", materialControllers.FetchAllMaterialPrices)
			materials.GET(":number", materialControllers.FetchMaterialPriceByNumber)
			materials.PATCH(":number", materialControllers.UpdateMaterialPrice)
			materials.DELETE(":number", materialControllers.DeleteMaterialPrice)
			materials.GET("search", materialControllers.SearchMaterialPriceByName)
		}

		quotations := v1.Group("/quotations")
		{
			quotations.POST("", quotationControllers.CreateQuotation)
			quotations.GET("", quotationControllers.FetchAllQuotationsByStatus)
			quotations.GET("stats", quotationControllers.FetchQuotationStats)
			quotations.GET(":number", quotationControllers.FetchQuotationByNumber)
			quotations.DELETE(":number", quotationControllers.DeleteQuotation)
			quotations.GET("search", quotationControllers.SearchQuotationByQuotationNumber)
			quotations.GET("customers/:number", quotationControllers.FetchQuotationsByCustomerNumber)
			quotations.PATCH(":number", quotationControllers.EditQuotation)
		}

	}

	return r, nil
}
