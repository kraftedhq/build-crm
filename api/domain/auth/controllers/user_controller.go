package controllers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"krafted.africa/crm/commons"
	"krafted.africa/crm/domain/auth/api/requests"
	"krafted.africa/crm/domain/auth/api/responses"
	"krafted.africa/crm/domain/auth/models"
	"krafted.africa/crm/pkg/database"
	"krafted.africa/crm/pkg/services"
)

func InviteUser(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var payload requests.InviteUserRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}

	payload.Prepare()
	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to validate payload"})
		return
	}

	userStatus := "INACTIVE"
	userNumber := commons.UUIDGenerator()

	var adminRole bool
	if payload.Status == "ADMIN" {
		adminRole = true
	} else {
		adminRole = false
	}

	saveUser := models.User{
		Number:    userNumber,
		Email:     payload.Email,
		FirstName: payload.FirstName,
		OtherName: payload.OtherName,
		Phone:     payload.Telephone,
		Role:      payload.Role,
		IsAdmin:   adminRole,
		Status:    userStatus,
	}

	if payload.Role == "ADMIN" {
		saveUser.IsAdmin = true
	} else {
		saveUser.IsAdmin = false
	}

	tx := database.DB.Begin()

	emailExists, _ := saveUser.GetByEmail(database.DB, payload.Email)
	if emailExists {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "User already has access to the CRM"})
		return
	}

	phoneNumberInUse, _ := saveUser.GetUserByPhone(database.DB, payload.Telephone)
	if phoneNumberInUse {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Phone number is already in use"})
		return
	}

	if err := tx.Create(&saveUser).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to invite user"})
		return
	}

	userToken := commons.UUIDGenerator()
	saveUserPasswordToken := models.PasswordReset{
		Number:     commons.UUIDGenerator(),
		UserNumber: userNumber,
		Token:      userToken,
		Status:     userStatus,
	}

	if err := tx.Create(&saveUserPasswordToken).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to create user token"})
		return
	}

	emailService := services.Info{
		Email:       payload.Email,
		Token:       userToken,
		MailType:    "RB BUildings CRM Invitation",
		UserName:    payload.FirstName,
		CurrentYear: time.Now().Year(),
		Type:        "invitation",
	}

	if err := emailService.SendEmail(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to send email"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to register user"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "User invited successfully"})
}

func EditProfile(c *gin.Context) {
	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var payload requests.SignUpInput
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload", "err": err.Error()})
		return
	}

	user.Prepare()
	if err := user.Validate("update"); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to validate input"})
		return
	}

	updateUser := models.User{
		FirstName: payload.FirstName,
		OtherName: payload.OtherName,
		Email:     payload.Email,
		Phone:     payload.Phone,
	}

	if err := database.DB.Model(&user).Where("number = ?", user.Number).Select(
		"FirstName", "OtherName", "Email", "Phone",
	).Updates(updateUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Profile has been updated successfully"})

}

func FetchUsers(c *gin.Context) {
	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var users []models.User
	if err := database.DB.Where("email != ?", user.Email).Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch users"})
		return
	}

	var userResponses []responses.UserResponse
	for _, user := range users {
		userResponse := responses.UserResponse{
			Number:    user.Number,
			Email:     user.Email,
			Name:      user.FirstName + " " + user.OtherName,
			FirstName: user.FirstName,
			OtherName: user.OtherName,
			Phone:     user.Phone,
			Status:    user.Status,
			Role:      user.Role,
		}
		userResponses = append(userResponses, userResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": userResponses})
}

func FetchUserDetails(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	userNumber := c.Param("number")
	var selectedUser models.User
	if err := database.DB.Where("number = ?", userNumber).First(&selectedUser).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
			return
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch user"})
			return
		}
	}

	userResponse := responses.UserResponse{
		Email:     selectedUser.Email,
		Name:      selectedUser.FirstName + " " + selectedUser.OtherName,
		FirstName: selectedUser.FirstName,
		OtherName: selectedUser.OtherName,
		Phone:     selectedUser.Phone,
		Role:      selectedUser.Role,
		Status:    selectedUser.Status,
	}

	c.JSON(http.StatusOK, gin.H{"data": userResponse})
}

func EditUserDetails(c *gin.Context) {
	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	if user.Role != "ADMIN" {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	if !user.IsAdmin {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	var payload requests.UpdateInput
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process payload"})
		return
	}
	payload.Prepare()
	if payload.FirstName == "" || payload.OtherName == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "First name and last name are required"})
		return
	}
	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to validate user details"})
		return
	}

	userNumber := c.Param("number")
	var selectedUser models.User
	if err := database.DB.Where("number = ?", userNumber).First(&selectedUser).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
			return
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch user"})
			return
		}
	}

	var adminRole bool
	if payload.Role == "ADMIN" {
		adminRole = true
	} else {
		adminRole = false
	}

	updateUser := models.User{
		Role:      payload.Role,
		Status:    payload.Status,
		FirstName: payload.FirstName,
		OtherName: payload.OtherName,
		Email:     payload.Email,
		Phone:     payload.Phone,
		IsAdmin:   adminRole,
	}

	if err := database.DB.Model(&selectedUser).Where("number = ?", userNumber).Select(
		"Role", "Status", "FirstName", "OtherName", "Email", "Phone", "IsAdmin",
	).Updates(updateUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User has been updated successfully", "payload": payload})
}

func DeleteUser(c *gin.Context) {
	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	if user.Role != "ADMIN" {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	if !user.IsAdmin {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	userNumber := c.Param("number")
	var customer models.User
	if err := database.DB.Where("number = ?", userNumber).First(&customer).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch user details"})
			return
		}
	}

	if err := database.DB.Delete(&customer).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to delete user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})

}
