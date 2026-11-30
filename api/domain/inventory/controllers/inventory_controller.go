package controllers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	inventoryModels "krafted.africa/crm/domain/inventory/models"
	materialModels "krafted.africa/crm/domain/material-prices/models"
	"krafted.africa/crm/pkg/database"
)

func CreateWarehouse(c *gin.Context) {
	var payload struct {
		Name              string  `json:"name"`
		Location          string  `json:"location"`
		TotalSquareMetres float64 `json:"total_square_metres"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse name is required"})
		return
	}
	warehouse := inventoryModels.Warehouse{Number: commons.UUIDGenerator(), Name: payload.Name, Location: payload.Location, TotalSquareMetres: payload.TotalSquareMetres}
	if err := database.DB.Create(&warehouse).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse could not be created"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Warehouse created successfully", "data": warehouse})
}

func FetchWarehouses(c *gin.Context) {
	var warehouses []inventoryModels.Warehouse
	if err := database.DB.Order("name ASC").Find(&warehouses).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch warehouses"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": warehouses, "total": len(warehouses)})
}

func FetchInventory(c *gin.Context) {
	var items []inventoryModels.InventoryItem
	if err := database.DB.Order("updated_at DESC").Find(&items).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch inventory"})
		return
	}

	response := []gin.H{}
	for _, item := range items {
		var material materialModels.MaterialPrice
		var warehouse inventoryModels.Warehouse
		database.DB.Where("number = ?", item.MaterialNumber).First(&material)
		database.DB.Where("number = ?", item.WarehouseNumber).First(&warehouse)
		response = append(response, gin.H{
			"number": item.Number, "material_number": item.MaterialNumber,
			"material_name": material.Name, "warehouse_number": item.WarehouseNumber,
			"warehouse_name": warehouse.Name, "quantity": item.Quantity,
			"reorder_level": item.ReorderLevel,
			"low_stock":     item.Quantity <= item.ReorderLevel,
		})
	}
	c.JSON(http.StatusOK, gin.H{"data": response, "total": len(response)})
}

func RecordStockMovement(c *gin.Context) {
	var payload struct {
		MaterialNumber  string  `json:"material_number"`
		WarehouseNumber string  `json:"warehouse_number"`
		MovementType    string  `json:"movement_type"`
		Quantity        float64 `json:"quantity"`
		Reference       string  `json:"reference"`
		Notes           string  `json:"notes"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.MaterialNumber == "" || payload.WarehouseNumber == "" || payload.Quantity <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Material, warehouse and a positive quantity are required"})
		return
	}
	payload.MovementType = normalizeMovement(payload.MovementType)
	if payload.MovementType != "IN" && payload.MovementType != "OUT" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Movement type must be IN or OUT"})
		return
	}

	err := database.DB.Transaction(func(tx *gorm.DB) error {
		var item inventoryModels.InventoryItem
		err := tx.Where("material_number = ? AND warehouse_number = ?", payload.MaterialNumber, payload.WarehouseNumber).First(&item).Error
		if err != nil && err != gorm.ErrRecordNotFound {
			return err
		}
		if err == gorm.ErrRecordNotFound {
			if payload.MovementType == "OUT" {
				return gorm.ErrRecordNotFound
			}
			item = inventoryModels.InventoryItem{Number: commons.UUIDGenerator(), MaterialNumber: payload.MaterialNumber, WarehouseNumber: payload.WarehouseNumber}
		}
		if payload.MovementType == "OUT" && item.Quantity < payload.Quantity {
			return gorm.ErrInvalidData
		}
		if payload.MovementType == "IN" {
			item.Quantity += payload.Quantity
		} else {
			item.Quantity -= payload.Quantity
		}
		if err == gorm.ErrRecordNotFound {
			if err := tx.Create(&item).Error; err != nil {
				return err
			}
		} else {
			if err := tx.Save(&item).Error; err != nil {
				return err
			}
		}

		movement := inventoryModels.StockMovement{Number: commons.UUIDGenerator(), MaterialNumber: payload.MaterialNumber, WarehouseNumber: payload.WarehouseNumber, MovementType: payload.MovementType, Quantity: payload.Quantity, Reference: payload.Reference, Notes: payload.Notes, MovementDate: time.Now()}
		return tx.Create(&movement).Error
	})
	if err == gorm.ErrInvalidData {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Insufficient stock for this stock out"})
		return
	}
	if err == gorm.ErrRecordNotFound {
		c.JSON(http.StatusBadRequest, gin.H{"message": "No inventory record exists for this material and warehouse"})
		return
	}
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to record stock movement"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Stock movement recorded successfully"})
}

func FetchStockMovements(c *gin.Context) {
	var movements []inventoryModels.StockMovement
	if err := database.DB.Order("movement_date DESC").Limit(200).Find(&movements).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch stock movements"})
		return
	}
	response := []gin.H{}
	for _, movement := range movements {
		var material materialModels.MaterialPrice
		var warehouse inventoryModels.Warehouse
		database.DB.Where("number = ?", movement.MaterialNumber).First(&material)
		database.DB.Where("number = ?", movement.WarehouseNumber).First(&warehouse)
		response = append(response, gin.H{"number": movement.Number, "material_name": material.Name, "warehouse_name": warehouse.Name, "movement_type": movement.MovementType, "quantity": movement.Quantity, "reference": movement.Reference, "notes": movement.Notes, "movement_date": movement.MovementDate})
	}
	c.JSON(http.StatusOK, gin.H{"data": response, "total": len(response)})
}

func AllocateMaterials(c *gin.Context) {
	var payload struct {
		ProjectNumber   string  `json:"project_number"`
		MaterialNumber  string  `json:"material_number"`
		WarehouseNumber string  `json:"warehouse_number"`
		Quantity        float64 `json:"quantity"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.ProjectNumber == "" || payload.MaterialNumber == "" || payload.WarehouseNumber == "" || payload.Quantity <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Project, material, warehouse and quantity are required"})
		return
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		var item inventoryModels.InventoryItem
		if err := tx.Where("material_number = ? AND warehouse_number = ?", payload.MaterialNumber, payload.WarehouseNumber).First(&item).Error; err != nil {
			return err
		}
		if item.Quantity < payload.Quantity {
			return gorm.ErrInvalidData
		}
		item.Quantity -= payload.Quantity
		if err := tx.Save(&item).Error; err != nil {
			return err
		}
		allocation := inventoryModels.MaterialAllocation{Number: commons.UUIDGenerator(), ProjectNumber: payload.ProjectNumber, MaterialNumber: payload.MaterialNumber, WarehouseNumber: payload.WarehouseNumber, Quantity: payload.Quantity, Status: "ALLOCATED", AllocationDate: time.Now()}
		if err := tx.Create(&allocation).Error; err != nil {
			return err
		}
		movement := inventoryModels.StockMovement{Number: commons.UUIDGenerator(), MaterialNumber: payload.MaterialNumber, WarehouseNumber: payload.WarehouseNumber, MovementType: "OUT", Quantity: payload.Quantity, Reference: "Project " + payload.ProjectNumber, Notes: "Project material allocation", MovementDate: time.Now()}
		return tx.Create(&movement).Error
	})
	if err == gorm.ErrInvalidData {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Insufficient stock for this allocation"})
		return
	}
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to allocate materials"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Materials allocated successfully"})
}

func FetchAllocations(c *gin.Context) {
	var allocations []inventoryModels.MaterialAllocation
	if err := database.DB.Order("allocation_date DESC").Limit(200).Find(&allocations).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch allocations"})
		return
	}
	response := []gin.H{}
	for _, allocation := range allocations {
		var material materialModels.MaterialPrice
		var warehouse inventoryModels.Warehouse
		database.DB.Where("number = ?", allocation.MaterialNumber).First(&material)
		database.DB.Where("number = ?", allocation.WarehouseNumber).First(&warehouse)
		response = append(response, gin.H{"number": allocation.Number, "project_number": allocation.ProjectNumber, "material_name": material.Name, "warehouse_name": warehouse.Name, "quantity": allocation.Quantity, "status": allocation.Status, "allocation_date": allocation.AllocationDate})
	}
	c.JSON(http.StatusOK, gin.H{"data": response, "total": len(response)})
}

func FetchInventoryReports(c *gin.Context) {
	var items []inventoryModels.InventoryItem
	var movements []inventoryModels.StockMovement
	var allocations []inventoryModels.MaterialAllocation
	database.DB.Find(&items)
	database.DB.Find(&movements)
	database.DB.Find(&allocations)

	stockIn, stockOut, lowStock := 0.0, 0.0, int64(0)
	for _, movement := range movements {
		if movement.MovementType == "IN" {
			stockIn += movement.Quantity
		} else {
			stockOut += movement.Quantity
		}
	}
	for _, item := range items {
		if item.Quantity <= item.ReorderLevel {
			lowStock++
		}
	}

	c.JSON(http.StatusOK, gin.H{"data": gin.H{
		"total_items": len(items), "stock_in": stockIn, "stock_out": stockOut,
		"low_stock_items": lowStock, "allocations": len(allocations),
		"warehouses": databaseWarehouseCount(),
	}})
}

func CreateInventoryItem(c *gin.Context) {
	var payload struct {
		MaterialNumber  string  `json:"material_number"`
		WarehouseNumber string  `json:"warehouse_number"`
		Quantity        float64 `json:"quantity"`
		ReorderLevel    float64 `json:"reorder_level"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.MaterialNumber == "" || payload.WarehouseNumber == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Material and warehouse are required"})
		return
	}
	if payload.Quantity < 0 || payload.ReorderLevel < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Quantity and reorder level must not be negative"})
		return
	}

	var existing inventoryModels.InventoryItem
	err := database.DB.Where("material_number = ? AND warehouse_number = ?", payload.MaterialNumber, payload.WarehouseNumber).First(&existing).Error
	if err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "This material already exists in the selected warehouse"})
		return
	}
	if err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to check inventory"})
		return
	}

	item := inventoryModels.InventoryItem{
		Number:          commons.UUIDGenerator(),
		MaterialNumber:  payload.MaterialNumber,
		WarehouseNumber: payload.WarehouseNumber,
		Quantity:        payload.Quantity,
		ReorderLevel:    payload.ReorderLevel,
	}
	if err := database.DB.Create(&item).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create inventory item"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Inventory item created successfully", "data": item})
}

func DeleteInventoryItem(c *gin.Context) {
	var item inventoryModels.InventoryItem
	if err := database.DB.Where("number = ?", c.Param("number")).First(&item).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Inventory item not found"})
		return
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Inventory item could not be deleted"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Inventory item deleted successfully"})
}

func FetchInventoryItem(c *gin.Context) {
	var item inventoryModels.InventoryItem
	if err := database.DB.Where("number = ?", c.Param("number")).First(&item).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Inventory item not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch inventory item"})
		return
	}

	var material materialModels.MaterialPrice
	var warehouse inventoryModels.Warehouse
	database.DB.Where("number = ?", item.MaterialNumber).First(&material)
	database.DB.Where("number = ?", item.WarehouseNumber).First(&warehouse)

	c.JSON(http.StatusOK, gin.H{"data": gin.H{
		"number": item.Number, "material_number": item.MaterialNumber,
		"material_name": material.Name, "warehouse_number": item.WarehouseNumber,
		"warehouse_name": warehouse.Name, "quantity": item.Quantity,
		"reorder_level": item.ReorderLevel, "low_stock": item.Quantity <= item.ReorderLevel,
	}})
}

func UpdateInventoryItem(c *gin.Context) {
	var item inventoryModels.InventoryItem
	if err := database.DB.Where("number = ?", c.Param("number")).First(&item).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Inventory item not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch inventory item"})
		return
	}

	var payload struct {
		MaterialNumber  string  `json:"material_number"`
		WarehouseNumber string  `json:"warehouse_number"`
		Quantity        float64 `json:"quantity"`
		ReorderLevel    float64 `json:"reorder_level"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.MaterialNumber == "" || payload.WarehouseNumber == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Material and warehouse are required"})
		return
	}
	if payload.Quantity < 0 || payload.ReorderLevel < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Quantity and reorder level must not be negative"})
		return
	}

	var existing inventoryModels.InventoryItem
	err := database.DB.Where("material_number = ? AND warehouse_number = ? AND number != ?", payload.MaterialNumber, payload.WarehouseNumber, item.Number).First(&existing).Error
	if err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "This material already exists in the selected warehouse"})
		return
	}
	if err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to check inventory"})
		return
	}

	updates := inventoryModels.InventoryItem{
		MaterialNumber:  payload.MaterialNumber,
		WarehouseNumber: payload.WarehouseNumber,
		Quantity:        payload.Quantity,
		ReorderLevel:    payload.ReorderLevel,
	}
	if err := database.DB.Model(&item).Select(
		"MaterialNumber", "WarehouseNumber", "Quantity", "ReorderLevel",
	).Updates(updates).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Inventory item could not be updated"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Inventory item updated successfully", "data": item})
}

func FetchWarehouse(c *gin.Context) {
	var warehouse inventoryModels.Warehouse
	if err := database.DB.Where("number = ?", c.Param("number")).First(&warehouse).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Warehouse not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch warehouse"})
		return
	}

	var inventoryCount int64
	var inventoryQuantity float64
	var items []inventoryModels.InventoryItem
	database.DB.Where("warehouse_number = ?", warehouse.Number).Find(&items)
	for _, item := range items {
		inventoryQuantity += item.Quantity
	}
	database.DB.Model(&inventoryModels.InventoryItem{}).Where("warehouse_number = ?", warehouse.Number).Count(&inventoryCount)

	c.JSON(http.StatusOK, gin.H{"data": gin.H{
		"warehouse":            warehouse,
		"inventory_item_count": inventoryCount,
		"total_stock_quantity": inventoryQuantity,
	}})
}

func UpdateWarehouse(c *gin.Context) {
	var warehouse inventoryModels.Warehouse
	if err := database.DB.Where("number = ?", c.Param("number")).First(&warehouse).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Warehouse not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch warehouse"})
		return
	}

	var payload struct {
		Name              string  `json:"name"`
		Location          string  `json:"location"`
		TotalSquareMetres float64 `json:"total_square_metres"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse name is required"})
		return
	}

	updates := inventoryModels.Warehouse{Name: payload.Name, Location: payload.Location, TotalSquareMetres: payload.TotalSquareMetres}
	if err := database.DB.Model(&warehouse).Select("Name", "Location", "TotalSquareMetres").Updates(updates).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse could not be updated"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Warehouse updated successfully", "data": warehouse})
}

func DeleteWarehouse(c *gin.Context) {
	var warehouse inventoryModels.Warehouse
	if err := database.DB.Where("number = ?", c.Param("number")).First(&warehouse).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Warehouse not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch warehouse"})
		return
	}

	var inventoryCount int64
	database.DB.Model(&inventoryModels.InventoryItem{}).Where("warehouse_number = ?", warehouse.Number).Count(&inventoryCount)
	if inventoryCount > 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse cannot be deleted while inventory items are assigned to it"})
		return
	}

	if err := database.DB.Delete(&warehouse).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Warehouse could not be deleted"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Warehouse deleted successfully"})
}

func normalizeMovement(value string) string {
	if value == "in" {
		return "IN"
	}
	if value == "out" {
		return "OUT"
	}
	if value == "IN" || value == "OUT" {
		return value
	}
	return ""
}

func databaseWarehouseCount() int64 {
	var count int64
	database.DB.Model(&inventoryModels.Warehouse{}).Count(&count)
	return count
}
