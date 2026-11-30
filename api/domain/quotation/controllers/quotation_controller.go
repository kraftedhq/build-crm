package controllers

import (
	"fmt"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	"krafted.africa/crm/domain/customer/models"
	"krafted.africa/crm/domain/quotation/api/requests"
	"krafted.africa/crm/domain/quotation/api/responses"
	quotationModel "krafted.africa/crm/domain/quotation/models"
	"krafted.africa/crm/pkg/database"
	"krafted.africa/crm/pkg/helpers"
	"krafted.africa/crm/pkg/services"
)

func CreateQuotation(c *gin.Context) {
	var payload requests.QuotationRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process details payload"})
		return
	}

	payload.Prepare()

	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": err.Error()})
		return
	}

	tx := database.DB.Begin()
	if tx.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to start quotation transaction"})
		return
	}

	currentYear := time.Now().Year()
	saveCustomerNumber := models.CustomerNumber{Number: commons.UUIDGenerator()}
	if err := tx.Create(&saveCustomerNumber).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to generate customer number"})
		return
	}

	generatedCustomerNumber := fmt.Sprintf("CST-%d-%03d", currentYear, saveCustomerNumber.ID)
	saveCustomer := models.Customer{
		Number:                  commons.UUIDGenerator(),
		FirstName:               payload.FirstName,
		OtherName:               payload.OtherName,
		PhoneNumber:             payload.PhoneNumber,
		StreetAddress:           payload.StreetAddress,
		PostalCode:              payload.PostalCode,
		EmailAddress:            payload.EmailAddress,
		City:                    payload.City,
		Province:                payload.Province,
		GeneratedCustomerNumber: generatedCustomerNumber,
	}
	if err := tx.Create(&saveCustomer).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create customer"})
		return
	}

	quotationNumber := quotationModel.QuotationNumber{Number: commons.UUIDGenerator()}
	if err := tx.Create(&quotationNumber).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to generate quotation number"})
		return
	}

	generatedQuotationNumber := fmt.Sprintf("QT-%d-%03d", currentYear, quotationNumber.ID)
	saveQuotation := quotationModel.Quotation{
		Number:                   commons.UUIDGenerator(),
		QuotationNumber:          generatedQuotationNumber,
		CustomerID:               saveCustomer.Number,
		Status:                   payload.Status,
		CurrencyCode:             "USD",
		GrandTotal:               payload.QuotationTotal,
		FirstName:                payload.FirstName,
		OtherName:                payload.OtherName,
		EmailAddress:             payload.EmailAddress,
		PhoneNumber:              payload.PhoneNumber,
		StreetAddress:            payload.StreetAddress,
		City:                     payload.City,
		Province:                 payload.Province,
		PostalCode:               payload.PostalCode,
		BuildingType:             payload.BuildingType,
		GeneratedQuotationNumber: generatedQuotationNumber,
		CustomerNumber:           saveCustomer.Number,
	}
	if err := tx.Create(&saveQuotation).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create quotation"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create quotation"})
		return
	}

	_ = generatedQuotationNumber

	for _, email := range []string{os.Getenv("SENDER_EMAIL_1"), os.Getenv("SENDER_EMAIL_2")} {
		if email == "" {
			continue
		}
		emailService := services.Info{
			Email: email, MailType: "CRM - New Quotation Form Entry",
			CurrentYear: time.Now().Year(), Type: "quotation",
		}
		if err := emailService.SendEmail(); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to send email to " + email})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Quotation created successfully"})
}

func FetchAllQuotationsByStatus(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var quotations []quotationModel.Quotation

	var query *gorm.DB

	status := c.Query("status")
	if status == "" {
		query = database.DB.Preload("Customer").Order("created_at DESC")
	} else {
		query = database.DB.Where("status = ?", status).Preload("Customer").Order("created_at DESC")
	}

	paginationParams := helpers.ParsePaginationParams(c)
	paginatedQuery, err := helpers.Paginate(query, paginationParams)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to paginate results"})
		return
	}

	err = paginatedQuery.Find(&quotations).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to  to fetch quotations"})
		return
	}

	var quotationResponses []responses.QuotationResponse
	for _, quotation := range quotations {
		quotationResponse := responses.QuotationResponse{
			Number:                   quotation.Number,
			CreatedAt:                quotation.CreatedAt.String(),
			UpdatedAt:                quotation.UpdatedAt.String(),
			GeneratedQuotationNumber: quotation.GeneratedQuotationNumber,
			Customer:                 quotation.Customer.FirstName + " " + quotation.Customer.OtherName,
			Status:                   quotation.Status,
			BuildingType:             quotation.BuildingType,
			PhoneNumber:              quotation.Customer.PhoneNumber,
		}

		quotationResponses = append(quotationResponses, quotationResponse)
	}

	var totalRecords int64
	_ = query.Model(&quotationModel.Quotation{}).Count(&totalRecords)

	c.JSON(http.StatusOK, gin.H{"data": quotationResponses, "total": totalRecords})
}

func FetchQuotationByNumber(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	quotationNumber := c.Param("number")
	var quotation quotationModel.Quotation
	if err := database.DB.Where("number = ?", quotationNumber).Preload("Customer").First(&quotation).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Quotation not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
			return
		}
	}

	quotationResponse := responses.QuotationResponse{
		Number:                   quotation.Number,
		CreatedAt:                quotation.CreatedAt.String(),
		UpdatedAt:                quotation.UpdatedAt.String(),
		GeneratedQuotationNumber: quotation.GeneratedQuotationNumber,
		Customer:                 quotation.Customer.FirstName + " " + quotation.Customer.OtherName,
		PhoneNumber:              quotation.Customer.PhoneNumber,
		StreetAddress:            quotation.Customer.StreetAddress,
		Email:                    quotation.Customer.EmailAddress,
		PostalCode:               quotation.Customer.PostalCode,
		City:                     quotation.Customer.City,
		Province:                 quotation.Customer.Province,
		Status:                   quotation.Status,
		BuildingType:             quotation.BuildingType,
	}

	c.JSON(http.StatusOK, gin.H{"data": quotationResponse})
}

func FetchQuotationStats(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var total int64
	var draft int64
	var inProgress int64
	var closed int64

	if err := database.DB.Model(&quotationModel.Quotation{}).Count(&total).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation statistics"})
		return
	}
	database.DB.Model(&quotationModel.Quotation{}).Where("status = ?", "DRAFT").Count(&draft)
	database.DB.Model(&quotationModel.Quotation{}).Where("status = ?", "INPROGRESS").Count(&inProgress)
	database.DB.Model(&quotationModel.Quotation{}).Where("status = ?", "CLOSED").Count(&closed)

	c.JSON(http.StatusOK, gin.H{"data": gin.H{
		"total": total, "draft": draft, "in_progress": inProgress, "closed": closed,
	}})
}

func DeleteQuotation(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var quotation quotationModel.Quotation
	if err := database.DB.Where("number = ?", c.Param("number")).First(&quotation).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Quotation not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
		return
	}

	if err := database.DB.Delete(&quotation).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to delete quotation"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Quotation deleted successfully"})
}

func SearchQuotationByQuotationNumber(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	queryText := c.Query("query")
	if queryText == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Query parameter is required"})
		return
	}

	var quotations []quotationModel.Quotation
	if err := database.DB.Preload("Customer").Where(
		"number LIKE ? OR generated_quotation_number LIKE ?",
		"%"+queryText+"%", "%"+queryText+"%",
	).Limit(20).Find(&quotations).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to search quotations"})
		return
	}

	results := make([]responses.QuotationResponse, 0, len(quotations))
	for _, quotation := range quotations {
		results = append(results, quotationResponse(quotation))
	}
	c.JSON(http.StatusOK, gin.H{"data": results})
}

func FetchQuotationsByCustomerNumber(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var customer models.Customer
	if err := database.DB.Where("number = ?", c.Param("number")).First(&customer).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Customer not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch customer"})
		return
	}

	var quotations []quotationModel.Quotation
	if err := database.DB.Where("customer_number = ?", customer.Number).Preload("Customer").Order("created_at DESC").Find(&quotations).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotations"})
		return
	}

	results := make([]responses.QuotationResponse, 0, len(quotations))
	for _, quotation := range quotations {
		results = append(results, quotationResponse(quotation))
	}
	c.JSON(http.StatusOK, gin.H{"data": results})
}

func EditQuotation(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var quotation quotationModel.Quotation
	if err := database.DB.Where("number = ?", c.Param("number")).First(&quotation).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Quotation not found"})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
		return
	}

	var payload requests.QuotationRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}
	payload.Prepare()

	updates := quotationModel.Quotation{
		Status: payload.Status, FirstName: payload.FirstName, OtherName: payload.OtherName,
		EmailAddress: payload.EmailAddress, PhoneNumber: payload.PhoneNumber,
		StreetAddress: payload.StreetAddress,
		PostalCode:    payload.PostalCode, City: payload.City, Province: payload.Province,
		BuildingType: payload.BuildingType,
	}
	if err := database.DB.Model(&quotation).Select(
		"Status", "FirstName", "OtherName", "EmailAddress", "PhoneNumber",
		"StreetAddress", "AlternativeStreetAddress", "PostalCode", "City", "Province", "BuildingType",
	).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update quotation"})
		return
	}

	if quotation.CustomerNumber != "" {
		customerUpdates := models.Customer{
			FirstName: payload.FirstName, OtherName: payload.OtherName, PhoneNumber: payload.PhoneNumber,
			StreetAddress: payload.StreetAddress,
			PostalCode:    payload.PostalCode, EmailAddress: payload.EmailAddress, City: payload.City,
			Province: payload.Province,
		}
		database.DB.Model(&models.Customer{}).Where("number = ?", quotation.CustomerNumber).Updates(customerUpdates)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Quotation updated successfully"})
}

func quotationResponse(quotation quotationModel.Quotation) responses.QuotationResponse {
	return responses.QuotationResponse{
		Number: quotation.Number, CreatedAt: quotation.CreatedAt.String(), UpdatedAt: quotation.UpdatedAt.String(),
		GeneratedQuotationNumber: quotation.GeneratedQuotationNumber,
		Customer:                 quotation.Customer.FirstName + " " + quotation.Customer.OtherName,
		Status:                   quotation.Status, Email: quotation.Customer.EmailAddress,
		PhoneNumber: quotation.Customer.PhoneNumber, StreetAddress: quotation.Customer.StreetAddress,
		PostalCode: quotation.Customer.PostalCode, City: quotation.Customer.City,
		Province: quotation.Customer.Province, BuildingType: quotation.BuildingType,
	}
}
