package routes

import (
	"fmt"
	"os"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
	"krafted.africa/crm/commons"
	authControllers "krafted.africa/crm/domain/auth/controllers"
	customerControllers "krafted.africa/crm/domain/customer/controllers"
	inventoryControllers "krafted.africa/crm/domain/inventory/controllers"
	materialControllers "krafted.africa/crm/domain/material-prices/controllers"
	metricsControllers "krafted.africa/crm/domain/metrics/controllers"
	personnelControllers "krafted.africa/crm/domain/personnel/controllers"
	quotationControllers "krafted.africa/crm/domain/quotation/controllers"
	workActivityControllers "krafted.africa/crm/domain/work-activities/controllers"
	"krafted.africa/crm/integrations"
	"krafted.africa/crm/pkg/middleware"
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

	auth := r.Group("/v1/auth")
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

		v1.GET("/metrics", metricsControllers.FetchMetrics)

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

		workActivities := v1.Group("/work-activities")
		{
			workActivities.POST("", workActivityControllers.CreateWorkActivity)
			workActivities.GET("", workActivityControllers.FetchWorkActivities)
			workActivities.GET("/board", workActivityControllers.FetchWorkActivityBoard)
			workActivities.PATCH("/board/:number/move", workActivityControllers.MoveWorkActivityOnBoard)
			workActivities.PATCH("/board/columns/reorder", workActivityControllers.ReorderWorkActivityColumns)
			workActivities.GET("/:number", workActivityControllers.FetchWorkActivity)
			workActivities.PATCH("/:number", workActivityControllers.UpdateWorkActivity)
			workActivities.DELETE("/:number", workActivityControllers.DeleteWorkActivity)
		}

		inventory := v1.Group("/inventory")
		{
			inventory.POST("warehouses", inventoryControllers.CreateWarehouse)
			inventory.GET("warehouses", inventoryControllers.FetchWarehouses)
			inventory.GET("warehouses/:number", inventoryControllers.FetchWarehouse)
			inventory.PATCH("warehouses/:number", inventoryControllers.UpdateWarehouse)
			inventory.DELETE("warehouses/:number", inventoryControllers.DeleteWarehouse)
			inventory.GET("", inventoryControllers.FetchInventory)
			inventory.POST("movements", inventoryControllers.RecordStockMovement)
			inventory.GET("movements", inventoryControllers.FetchStockMovements)
			inventory.POST("allocations", inventoryControllers.AllocateMaterials)
			inventory.GET("allocations", inventoryControllers.FetchAllocations)
			inventory.GET("reports", inventoryControllers.FetchInventoryReports)
			inventory.POST("items", inventoryControllers.CreateInventoryItem)
			inventory.GET("/:number", inventoryControllers.FetchInventoryItem)
			inventory.PATCH("/:number", inventoryControllers.UpdateInventoryItem)
			inventory.DELETE("/:number", inventoryControllers.DeleteInventoryItem)
		}

		personnel := v1.Group("/personnel")
		{
			personnel.POST("", personnelControllers.CreatePersonnel)
			personnel.GET("", personnelControllers.FetchPersonnel)
			personnel.GET("/:number", personnelControllers.FetchPersonnelDetails)
			personnel.PATCH("/:number", personnelControllers.UpdatePersonnel)
			personnel.DELETE("/:number", personnelControllers.DeletePersonnel)
		}
	}

	return r, nil
}
