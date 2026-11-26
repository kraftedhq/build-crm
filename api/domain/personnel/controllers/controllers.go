package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	personnelModels "krafted.africa/crm/domain/personnel/models"
	"krafted.africa/crm/pkg/database"
)

func CreatePersonnel(c *gin.Context) {
	var payload struct {
		Name       string `json:"name"`
		Email      string `json:"email"`
		Phone      string `json:"phone"`
		Role       string `json:"role"`
		JobTitle   string `json:"job_title"`
		Department string `json:"department"`
		Address    string `json:"address"`
		Status     string `json:"status"`
		Notes      string `json:"notes"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil || payload.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel name is required"})
		return
	}

	status := payload.Status
	if status == "" {
		status = "ACTIVE"
	}
	person := personnelModels.Personnel{
		Number: commons.UUIDGenerator(), Name: payload.Name, Email: payload.Email,
		Phone: payload.Phone, Role: payload.Role, JobTitle: payload.JobTitle,
		Department: payload.Department, Address: payload.Address,
		Status: status, Notes: payload.Notes,
	}
	if err := database.DB.Create(&person).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel could not be created"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Personnel created successfully", "data": person})
}

func FetchPersonnel(c *gin.Context) {
	var personnel []personnelModels.Personnel
	if err := database.DB.Order("name ASC").Find(&personnel).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch personnel"})
		return
	}
	if personnel == nil {
		personnel = []personnelModels.Personnel{}
	}
	c.JSON(http.StatusOK, gin.H{"data": personnel, "total": len(personnel)})
}

func FetchPersonnelDetails(c *gin.Context) {
	var person personnelModels.Personnel
	if err := database.DB.Where("number = ?", c.Param("number")).First(&person).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Personnel not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch personnel"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": person})
}

func UpdatePersonnel(c *gin.Context) {
	var payload struct {
		Name       string `json:"name"`
		Email      string `json:"email"`
		Phone      string `json:"phone"`
		Role       string `json:"role"`
		JobTitle   string `json:"job_title"`
		Department string `json:"department"`
		Address    string `json:"address"`
		Status     string `json:"status"`
		Notes      string `json:"notes"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid input"})
		return
	}
	if payload.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel name is required"})
		return
	}
	if payload.Status != "" && payload.Status != "ACTIVE" && payload.Status != "INACTIVE" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel status must be ACTIVE or INACTIVE"})
		return
	}

	var person personnelModels.Personnel
	if err := database.DB.Where("number = ?", c.Param("number")).First(&person).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Personnel not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch personnel"})
		return
	}

	// Update the personnel record
	status := payload.Status
	if status == "" {
		status = person.Status
	}

	updates := personnelModels.Personnel{
		Name:       payload.Name,
		Email:      payload.Email,
		Phone:      payload.Phone,
		Role:       payload.Role,
		JobTitle:   payload.JobTitle,
		Department: payload.Department,
		Address:    payload.Address,
		Status:     status,
		Notes:      payload.Notes,
	}

	if err := database.DB.Model(&person).Select(
		"Name", "Email", "Phone", "Role", "JobTitle", "Department", "Address", "Status", "Notes",
	).Updates(updates).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel could not be updated"})
		return
	}
	if err := database.DB.Where("number = ?", c.Param("number")).First(&person).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to reload updated personnel"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Personnel updated successfully", "data": person})
}

func DeletePersonnel(c *gin.Context) {
	var person personnelModels.Personnel
	if err := database.DB.Where("number = ?", c.Param("number")).First(&person).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Personnel not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to find personnel"})
		return
	}
	if err := database.DB.Delete(&person).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Personnel could not be deleted"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Personnel deleted successfully"})
}
