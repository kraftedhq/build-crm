package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	inventoryModels "rbbuildings.co.uk/crm/domain/inventory/models"
	personnelModels "rbbuildings.co.uk/crm/domain/personnel/models"
	quotationModels "rbbuildings.co.uk/crm/domain/quotation/models"
	workActivityModels "rbbuildings.co.uk/crm/domain/work-activities/models"
	"rbbuildings.co.uk/crm/pkg/database"
)

func FetchMetrics(c *gin.Context) {
	var metrics = gin.H{}

	quotationMetrics := map[string]int64{}
	for name, status := range map[string]string{
		"draft":            "DRAFT",
		"pending_review":   "PENDING_REVIEW",
		"deposit_required": "DEPOSIT_REQUIRED",
		"pending_approval": "PENDING_APPROVAL",
	} {
		var count int64
		if err := database.DB.Model(&quotationModels.Quotation{}).Where("status = ?", status).Count(&count).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation metrics"})
			return
		}
		quotationMetrics[name] = count
	}

	var warehouses, inventoryItems, lowStockItems, stockIn, stockOut int64
	if err := database.DB.Model(&inventoryModels.Warehouse{}).Count(&warehouses).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch warehouse metrics"})
		return
	}
	if err := database.DB.Model(&inventoryModels.InventoryItem{}).Count(&inventoryItems).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch inventory item metrics"})
		return
	}
	if err := database.DB.Model(&inventoryModels.InventoryItem{}).Where("quantity <= reorder_level").Count(&lowStockItems).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch low stock metrics"})
		return
	}
	if err := database.DB.Model(&inventoryModels.StockMovement{}).Where("movement_type = ?", "IN").Count(&stockIn).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch stock in metrics"})
		return
	}
	if err := database.DB.Model(&inventoryModels.StockMovement{}).Where("movement_type = ?", "OUT").Count(&stockOut).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch stock out metrics"})
		return
	}

	var personnel, activePersonnel int64
	if err := database.DB.Model(&personnelModels.Personnel{}).Count(&personnel).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch personnel metrics"})
		return
	}
	if err := database.DB.Model(&personnelModels.Personnel{}).Where("status = ?", "ACTIVE").Count(&activePersonnel).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch active personnel metrics"})
		return
	}

	var workActivities, plannedActivities, inProgressActivities int64
	if err := database.DB.Model(&workActivityModels.WorkActivity{}).Count(&workActivities).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch work activity metrics"})
		return
	}
	if err := database.DB.Model(&workActivityModels.WorkActivity{}).Where("stage = ?", "PLANNED").Count(&plannedActivities).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch planned activity metrics"})
		return
	}
	if err := database.DB.Model(&workActivityModels.WorkActivity{}).Where("stage = ?", "IN_PROGRESS").Count(&inProgressActivities).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch in-progress activity metrics"})
		return
	}

	metrics = gin.H{
		"draft_quotations":            quotationMetrics["draft"],
		"pending_review_quotations":   quotationMetrics["pending_review"],
		"deposit_required_quotations": quotationMetrics["deposit_required"],
		"pending_approval_quotations": quotationMetrics["pending_approval"],
		"warehouses":                  warehouses,
		"inventory_items":             inventoryItems,
		"stock_in":                    stockIn,
		"stock_out":                   stockOut,
		"low_stock_items":             lowStockItems,
		"personnel":                   personnel,
		"active_personnel":            activePersonnel,
		"work_activities":             workActivities,
		"planned_activities":          plannedActivities,
		"in_progress_activities":      inProgressActivities,
	}

	c.JSON(http.StatusOK, gin.H{"data": metrics})
}
