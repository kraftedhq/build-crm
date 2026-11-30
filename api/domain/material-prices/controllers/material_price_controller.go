package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	"krafted.africa/crm/domain/material-prices/api/requests"
	"krafted.africa/crm/domain/material-prices/api/responses"
	"krafted.africa/crm/domain/material-prices/models"
	"krafted.africa/crm/pkg/database"
	"krafted.africa/crm/pkg/helpers"
)

func CreateMaterialPrice(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var payload requests.MaterialRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}

	payload.Prepare()
	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to validate payload"})
		return
	}

	saveMaterial := models.MaterialPrice{
		Number:   commons.UUIDGenerator(),
		Name:     payload.Name,
		UnitCost: payload.UnitCost,
	}

	var duplicateMaterial models.MaterialPrice
	if err := database.DB.Where("name = ?", saveMaterial.Name).First(&duplicateMaterial).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Material with the same name already exists"})
		return
	}

	if err := database.DB.Create(&saveMaterial).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create material"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Material created successfully"})
}

func FetchAllMaterialPrices(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	paginationParams := helpers.ParsePaginationParams(c)
	var query *gorm.DB

	var materialPrices []models.MaterialPrice

	query = database.DB.Model(&materialPrices).Order("created_at DESC")

	paginatedQuery, err := helpers.Paginate(query, paginationParams)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to paginate results"})
		return
	}

	err = paginatedQuery.Find(&materialPrices).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to  to fetch material prices"})
		return
	}

	var totalRecords int64
	_ = database.DB.Model(&models.MaterialPrice{}).Count(&totalRecords)

	var materialPriceResponses []responses.MaterialResponse
	for _, material := range materialPrices {
		materialPriceResponse := responses.MaterialResponse{
			Number:         material.Number,
			Name:           material.Name,
			UnitCost:       material.UnitCost,
			NameIdentifier: material.NameIdentifier,
			CreatedAt:      material.CreatedAt,
			UpdatedAt:      material.UpdatedAt,
		}

		materialPriceResponses = append(materialPriceResponses, materialPriceResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": materialPriceResponses, "total": totalRecords})
}

func FetchMaterialPriceByNumber(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	materialNumber := c.Param("number")
	var material models.MaterialPrice
	if err := database.DB.Where("number = ?", materialNumber).First(&material).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Material not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch material"})
			return
		}
	}

	response := responses.MaterialResponse{
		Number:         material.Number,
		Name:           material.Name,
		UnitCost:       material.UnitCost,
		NameIdentifier: material.NameIdentifier,
		CreatedAt:      material.CreatedAt,
		UpdatedAt:      material.UpdatedAt,
	}

	c.JSON(http.StatusOK, gin.H{"data": response})
}

func DeleteMaterialPrice(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	materialNumber := c.Param("number")
	var material models.MaterialPrice
	if err := database.DB.Where("number = ?", materialNumber).First(&material).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Material not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch material"})
			return
		}
	}

	if err := database.DB.Delete(&material).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to delete material"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Customer deleted successfully"})
}

func UpdateMaterialPrice(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	materialNumber := c.Param("number")
	var material models.MaterialPrice
	if err := database.DB.Where("number = ?", materialNumber).First(&material).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Material price not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch material price"})
			return
		}
	}

	var payload requests.MaterialRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}

	updateMaterial := models.MaterialPrice{
		Name:     payload.Name,
		UnitCost: payload.UnitCost,
	}

	if err := database.DB.Model(&material).Where("number = ?", materialNumber).Select(
		"Name", "UnitCost",
	).Updates(updateMaterial).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update material price"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Material price has been updated successfully"})
}

func SearchMaterialPriceByName(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	searchQuery := c.Query("query")
	if searchQuery == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Search query is required"})
		return
	}

	var materialPrices []models.MaterialPrice
	if err := database.DB.Where("name ILIKE ?", "%"+searchQuery+"%").Find(&materialPrices).Order("created_at DESC").Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search material prices"})
		return
	}

	var totalRecords int64
	_ = database.DB.Model(&models.MaterialPrice{}).Count(&totalRecords)

	var materialPriceResponses []responses.MaterialResponse
	for _, material := range materialPrices {
		materialPriceResponse := responses.MaterialResponse{
			Number:         material.Number,
			Name:           material.Name,
			UnitCost:       material.UnitCost,
			NameIdentifier: material.NameIdentifier,
			CreatedAt:      material.CreatedAt,
			UpdatedAt:      material.UpdatedAt,
		}

		materialPriceResponses = append(materialPriceResponses, materialPriceResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": materialPriceResponses, "total": len(materialPriceResponses)})
}
