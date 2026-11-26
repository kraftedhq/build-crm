package controllers

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	"krafted.africa/crm/domain/customer/api/requests"
	"krafted.africa/crm/domain/customer/api/responses"
	"krafted.africa/crm/domain/customer/models"
	"krafted.africa/crm/pkg/database"
	"krafted.africa/crm/pkg/helpers"
)

func CreateCustomer(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var payload requests.CustomerRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}

	payload.Prepare()

	tx := database.DB.Begin()

	currentYear := time.Now().Year()

	saveCustomerNumber := models.CustomerNumber{
		Number: commons.UUIDGenerator(),
	}

	if err := tx.Create(&saveCustomerNumber).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to generate customer number"})
		return
	}

	generatedCustomerNumber := fmt.Sprintf("CST-%s%03d", strconv.Itoa(currentYear), saveCustomerNumber.ID)

	saveCustomer := models.Customer{
		Number:                   commons.UUIDGenerator(),
		FirstName:                payload.FirstName,
		OtherName:                payload.OtherName,
		PhoneNumber:              payload.PhoneNumber,
		StreetAddress:            payload.StreetAddress,
		AlternativeStreetAddress: payload.AlternativeStreetAddress,
		PostalCode:               payload.PostalCode,
		EmailAddress:             payload.EmailAddress,
		City:                     payload.City,
		Province:                 payload.Province,
		GeneratedCustomerNumber:  generatedCustomerNumber,
	}

	if err := tx.Create(&saveCustomer).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create customer"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create customer"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Customer created successfully"})
}

func FetchAllCustomers(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	paginationParams := helpers.ParsePaginationParams(c)

	var customers []models.Customer
	var query *gorm.DB

	status := c.Query("status")
	if status == "" {
		query = database.DB.Model(&customers).Order("created_at DESC")
	} else {
		query = database.DB.Where("status = ?", status).Order("created_at DESC")
	}

	paginatedQuery, err := helpers.Paginate(query, paginationParams)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to paginate results"})
		return
	}

	err = paginatedQuery.Find(&customers).Error
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to  to fetch customers"})
		return
	}

	var totalRecords int64
	_ = query.Model(&models.Customer{}).Count(&totalRecords)

	var customerResponses []responses.CustomerResponse
	for _, customer := range customers {
		customerResponse := responses.CustomerResponse{
			Number:                   customer.Number,
			Name:                     customer.FirstName + " " + customer.OtherName,
			PhoneNumber:              customer.PhoneNumber,
			StreetAddress:            customer.StreetAddress,
			Status:                   customer.Status,
			AlternativeStreetAddress: customer.AlternativeStreetAddress,
			PostalCode:               customer.PostalCode,
			EmailAddress:             customer.EmailAddress,
			City:                     customer.City,
			Province:                 customer.Province,
			GeneratedCustomerNumber:  customer.GeneratedCustomerNumber,
		}

		customerResponses = append(customerResponses, customerResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": customerResponses, "total": totalRecords})
}

func FetchCustomerByNumber(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	customerNumber := c.Param("number")
	var customer models.Customer
	if err := database.DB.Where("number = ?", customerNumber).First(&customer).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Customer not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch customer"})
			return
		}
	}

	customerResponse := responses.CustomerResponse{
		Number:                   customer.Number,
		Name:                     customer.FirstName + " " + customer.OtherName,
		FirstName:                customer.FirstName,
		OtherName:                customer.OtherName,
		PhoneNumber:              customer.PhoneNumber,
		StreetAddress:            customer.StreetAddress,
		Status:                   customer.Status,
		AlternativeStreetAddress: customer.AlternativeStreetAddress,
		PostalCode:               customer.PostalCode,
		EmailAddress:             customer.EmailAddress,
		City:                     customer.City,
		Province:                 customer.Province,
		GeneratedCustomerNumber:  customer.GeneratedCustomerNumber,
	}

	c.JSON(http.StatusOK, gin.H{"data": customerResponse})
}

func DeleteCustomer(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	customerNumber := c.Param("number")
	var customer models.Customer
	if err := database.DB.Where("number = ?", customerNumber).First(&customer).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Customer not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch customer"})
			return
		}
	}

	if err := database.DB.Delete(&customer).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to delete customer"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Customer deleted successfully"})
}

func UpdateCustomer(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	customerNumber := c.Param("number")
	var customer models.Customer
	if err := database.DB.Where("number = ?", customerNumber).First(&customer).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Customer not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch customer"})
			return
		}
	}

	var payload requests.CustomerRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}

	updateCustomer := models.Customer{
		FirstName:                payload.FirstName,
		OtherName:                payload.OtherName,
		PhoneNumber:              payload.PhoneNumber,
		StreetAddress:            payload.StreetAddress,
		AlternativeStreetAddress: payload.AlternativeStreetAddress,
		PostalCode:               payload.PostalCode,
		EmailAddress:             payload.EmailAddress,
		City:                     payload.City,
		Status:                   payload.Status,
		Province:                 payload.Province,
	}

	if err := database.DB.Model(&customer).Where("number = ?", customerNumber).Select(
		"FirstName", "OtherName", "PhoneNumber", "StreetAddress", "AlternativeStreetAddress",
		"PostalCode", "EmailAddress", "City", "Status", "Province",
	).Updates(updateCustomer).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update customer"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Customer has been updated successfully"})
}

func SearchCustomerByName(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	query := c.Query("query")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Query parameter is required"})
		return
	}

	var customers []models.Customer
	if err := database.DB.Where("first_name ILIKE ? OR other_name ILIKE ?", "%"+query+"%", "%"+query+"%").Find(&customers).Order("created_at DESC").Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch customers"})
		return
	}

	var customerResponses []responses.CustomerResponse
	for _, customer := range customers {
		customerResponse := responses.CustomerResponse{
			Number:                   customer.Number,
			Name:                     customer.FirstName + " " + customer.OtherName,
			GeneratedCustomerNumber:  customer.GeneratedCustomerNumber,
			PhoneNumber:              customer.PhoneNumber,
			StreetAddress:            customer.StreetAddress,
			Status:                   customer.Status,
			AlternativeStreetAddress: customer.AlternativeStreetAddress,
			PostalCode:               customer.PostalCode,
			EmailAddress:             customer.EmailAddress,
			City:                     customer.City,
			Province:                 customer.Province,
		}

		customerResponses = append(customerResponses, customerResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": customerResponses})
}
