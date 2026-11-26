package controllers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	personnelModels "krafted.africa/crm/domain/personnel/models"
	workActivityModels "krafted.africa/crm/domain/work-activities/models"
	"krafted.africa/crm/pkg/database"
)

func CreateWorkActivity(c *gin.Context) {
	var payload struct {
		Title               string  `json:"title"`
		Stage               string  `json:"stage"`
		CustomerNumber      string  `json:"customer_number"`
		Address             string  `json:"address"`
		Description         string  `json:"description"`
		AssignedPerson      string  `json:"assigned_person"`
		Estimate            float64 `json:"estimate"`
		Notes               string  `json:"notes"`
		PeopleInvolved      string  `json:"people_involved"`
		ToolsNeeded         string  `json:"tools_needed"`
		InCharge            string  `json:"in_charge"`
		StartDate           string  `json:"start_date"`
		EstimatedCompletion string  `json:"estimated_completion_date"`
	}

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid work activity details"})
		return
	}
	if payload.Title == "" || payload.AssignedPerson == "" || payload.InCharge == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Title, assigned person and in-charge are required"})
		return
	}

	if payload.AssignedPerson != "" {
		var assigned personnelModels.Personnel
		if err := database.DB.Where("number = ? AND status = ?", payload.AssignedPerson, "ACTIVE").First(&assigned).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Assigned person must be active personnel"})
			return
		}
	}
	if payload.InCharge != "" {
		var inCharge personnelModels.Personnel
		if err := database.DB.Where("number = ? AND status = ?", payload.InCharge, "ACTIVE").First(&inCharge).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "In-charge must be active personnel"})
			return
		}
	}

	if payload.StartDate == "" || payload.EstimatedCompletion == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Start date and estimated completion date are required"})
		return
	}
	startDate, err := time.Parse("2006-01-02", payload.StartDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Start date is invalid"})
		return
	}
	estimatedCompletion, err := time.Parse("2006-01-02", payload.EstimatedCompletion)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Estimated completion date is invalid"})
		return
	}
	if estimatedCompletion.Before(startDate) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Estimated completion date cannot be before start date"})
		return
	}

	activity := workActivityModels.WorkActivity{
		Number: commons.UUIDGenerator(), Title: payload.Title, Stage: payload.Stage,
		CustomerNumber: payload.CustomerNumber, Address: payload.Address,
		Description: payload.Description, AssignedPerson: payload.AssignedPerson,
		Estimate: payload.Estimate, Notes: payload.Notes,
		PeopleInvolved: payload.PeopleInvolved, ToolsNeeded: payload.ToolsNeeded,
		InCharge: payload.InCharge, StartDate: startDate, EstimatedCompletion: estimatedCompletion,
	}
	if err := database.DB.Create(&activity).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Work activity could not be created"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Work activity created successfully", "data": activity})
}

func FetchWorkActivities(c *gin.Context) {
	var activities []workActivityModels.WorkActivity
	if err := database.DB.Order("start_date DESC").Find(&activities).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch work activities"})
		return
	}
	if activities == nil {
		activities = []workActivityModels.WorkActivity{}
	}
	var response = []gin.H{}
	for _, activity := range activities {
		var assigned personnelModels.Personnel
		var inCharge personnelModels.Personnel
		database.DB.Where("number = ?", activity.AssignedPerson).First(&assigned)
		database.DB.Where("number = ?", activity.InCharge).First(&inCharge)
		response = append(response, gin.H{
			"number": activity.Number, "title": activity.Title, "stage": activity.Stage,
			"customer_number": activity.CustomerNumber, "address": activity.Address,
			"description":          activity.Description,
			"assigned_person":      activity.AssignedPerson,
			"assigned_person_name": assigned.Name,
			"estimate":             activity.Estimate, "notes": activity.Notes,
			"people_involved": activity.PeopleInvolved, "tools_needed": activity.ToolsNeeded,
			"in_charge": activity.InCharge, "in_charge_name": inCharge.Name,
			"start_date":                activity.StartDate,
			"estimated_completion_date": activity.EstimatedCompletion,
		})
	}
	c.JSON(http.StatusOK, gin.H{"data": response, "total": len(response)})
}

func FetchWorkActivity(c *gin.Context) {
	var activity workActivityModels.WorkActivity
	if err := database.DB.Where("number = ?", c.Param("number")).First(&activity).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Work activity not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch work activity"})
		return
	}

	var assigned personnelModels.Personnel
	var inCharge personnelModels.Personnel
	database.DB.Where("number = ?", activity.AssignedPerson).First(&assigned)
	database.DB.Where("number = ?", activity.InCharge).First(&inCharge)

	c.JSON(http.StatusOK, gin.H{"data": gin.H{
		"number": activity.Number, "title": activity.Title, "stage": activity.Stage,
		"customer_number": activity.CustomerNumber, "address": activity.Address,
		"description": activity.Description, "assigned_person": activity.AssignedPerson,
		"assigned_person_name": assigned.Name, "estimate": activity.Estimate,
		"notes": activity.Notes, "people_involved": activity.PeopleInvolved,
		"tools_needed": activity.ToolsNeeded, "in_charge": activity.InCharge,
		"in_charge_name": inCharge.Name, "start_date": activity.StartDate,
		"estimated_completion_date": activity.EstimatedCompletion,
	}})
}

func UpdateWorkActivity(c *gin.Context) {
	var activity workActivityModels.WorkActivity
	if err := database.DB.Where("number = ?", c.Param("number")).First(&activity).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Work activity not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch work activity"})
		return
	}

	var payload struct {
		Title               string  `json:"title"`
		Stage               string  `json:"stage"`
		CustomerNumber      string  `json:"customer_number"`
		Address             string  `json:"address"`
		Description         string  `json:"description"`
		AssignedPerson      string  `json:"assigned_person"`
		Estimate            float64 `json:"estimate"`
		Notes               string  `json:"notes"`
		PeopleInvolved      string  `json:"people_involved"`
		ToolsNeeded         string  `json:"tools_needed"`
		InCharge            string  `json:"in_charge"`
		StartDate           string  `json:"start_date"`
		EstimatedCompletion string  `json:"estimated_completion_date"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid work activity details"})
		return
	}
	if payload.Title == "" || payload.AssignedPerson == "" || payload.InCharge == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Title, assigned person and in-charge are required"})
		return
	}

	var assigned personnelModels.Personnel
	if err := database.DB.Where("number = ? AND status = ?", payload.AssignedPerson, "ACTIVE").First(&assigned).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Assigned person must be active personnel"})
		return
	}
	var inCharge personnelModels.Personnel
	if err := database.DB.Where("number = ? AND status = ?", payload.InCharge, "ACTIVE").First(&inCharge).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "In-charge must be active personnel"})
		return
	}

	startDate, err := time.Parse("2006-01-02", payload.StartDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Start date is invalid"})
		return
	}
	estimatedCompletion, err := time.Parse("2006-01-02", payload.EstimatedCompletion)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Estimated completion date is invalid"})
		return
	}
	if estimatedCompletion.Before(startDate) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Estimated completion date cannot be before start date"})
		return
	}

	updates := workActivityModels.WorkActivity{
		Title:               payload.Title,
		Stage:               payload.Stage,
		CustomerNumber:      payload.CustomerNumber,
		Address:             payload.Address,
		Description:         payload.Description,
		AssignedPerson:      payload.AssignedPerson,
		Estimate:            payload.Estimate,
		Notes:               payload.Notes,
		PeopleInvolved:      payload.PeopleInvolved,
		ToolsNeeded:         payload.ToolsNeeded,
		InCharge:            payload.InCharge,
		StartDate:           startDate,
		EstimatedCompletion: estimatedCompletion,
	}
	if err := database.DB.Model(&activity).Select(
		"Title", "Stage", "CustomerNumber", "Address", "Description", "AssignedPerson",
		"Estimate", "Notes", "PeopleInvolved", "ToolsNeeded", "InCharge",
		"StartDate", "EstimatedCompletion",
	).Updates(updates).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Work activity could not be updated"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Work activity updated successfully", "data": activity})
}

func DeleteWorkActivity(c *gin.Context) {
	var activity workActivityModels.WorkActivity
	if err := database.DB.Where("number = ?", c.Param("number")).First(&activity).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Work activity not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to find work activity"})
		return
	}
	if err := database.DB.Delete(&activity).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Work activity could not be deleted"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Work activity deleted successfully"})
}
