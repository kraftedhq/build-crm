package controllers

import (
	"html"
	"net/http"
	"net/mail"
	"os"
	"strings"
	"time"

	"github.com/badoux/checkmail"
	"github.com/gin-gonic/gin"
	"rbbuildings.co.uk/crm/commons"
	"rbbuildings.co.uk/crm/domain/auth/api/requests"
	"rbbuildings.co.uk/crm/domain/auth/api/responses"
	"rbbuildings.co.uk/crm/domain/auth/models"
	"rbbuildings.co.uk/crm/pkg/database"
	"rbbuildings.co.uk/crm/pkg/services"
)

func RegisterUser(c *gin.Context) {
	var payload requests.SignUpInput
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	payload.Prepare()
	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	userNumber := commons.UUIDGenerator()
	userStatus := "INACTIVE"

	if err := checkmail.ValidateFormat(payload.Email); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "invalid email address"})
		return
	}

	var adminRole bool
	if payload.Role == "ADMIN" {
		adminRole = true
	} else {
		adminRole = false
	}

	user := models.User{
		Number:    userNumber,
		FirstName: payload.FirstName,
		OtherName: payload.OtherName,
		Email:     strings.ToLower(payload.Email),
		Phone:     payload.Phone,
		Status:    userStatus,
		IsAdmin:   adminRole,
	}

	emailExists, _ := user.GetByEmail(database.DB, user.Email)
	if emailExists {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Email is already in use"})
		return
	}

	phoneNumberInUse, _ := user.GetUserByPhone(database.DB, user.Phone)
	if phoneNumberInUse {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Phone number is already in use"})
		return
	}

	tx := database.DB.Begin()

	if err := tx.Create(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to register user", "err": err.Error()})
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
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to save user password"})
		return
	}

	emailService := services.Info{
		Email:       user.Email,
		Token:       userToken,
		MailType:    "CRM Account Creation",
		UserName:    user.FirstName,
		CurrentYear: time.Now().Year(),
		Type:        "registration",
	}

	if err := emailService.SendEmail(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to send email"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to register user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "User registered sucessfully"})
}

func Login(c *gin.Context) {
	var payload requests.SignInRequest

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	payload.Prepare()
	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	if _, err := mail.ParseAddress(payload.Email); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid email address"})
		return
	}

	var user models.User
	if err := database.DB.Where("email = ?", strings.ToLower(payload.Email)).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Email not found"})
		return
	}

	var userPassword models.UserPassword
	if err := database.DB.Where("user_number = ?", user.Number).First(&userPassword).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "You have not yet set a password"})
		return
	}

	if user.Status != "ACTIVE" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Account is not active"})
		return
	}

	_, err := commons.ComparePassword(userPassword.UserPassword, payload.Password)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Password or email is invalid"})
		return
	}

	err = user.Validate("login")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to validate input"})
		return
	}

	accessTokenDetails, err := services.CreateToken(user.Number)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
	}

	refreshTokenDetails, err := services.CreateToken(user.Number)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	secureValue := true
	domainValue := os.Getenv("BASE_URL")
	if os.Getenv("ENVIRONMENT") == "dev" {
		secureValue = false
		domainValue = ""
	}

	c.SetCookie("access_token", *accessTokenDetails.Token, 900, "/", domainValue, secureValue, secureValue)
	c.SetSameSite(http.SameSiteStrictMode)

	c.SetCookie("refresh_token", *refreshTokenDetails.Token, 900, "/", domainValue, secureValue, secureValue)
	c.SetSameSite(http.SameSiteStrictMode)

	c.SetCookie("logged_in", "true", 900, "/", domainValue, secureValue, secureValue)
	c.SetSameSite(http.SameSiteStrictMode)

	c.JSON(http.StatusOK, gin.H{"token": accessTokenDetails.Token, "userNumber": user.Number, "role": user.Role})
}

func ResetPassword(c *gin.Context) {
	type ResetPasswordInput struct {
		Email string `json:"email" binding:"required"`
	}

	var payload ResetPasswordInput

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	if payload.Email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Email is required"})
		return
	}

	email := html.EscapeString(strings.TrimSpace(strings.ToLower(payload.Email)))
	if _, err := mail.ParseAddress(email); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid email address"})
		return
	}

	var user models.User

	if err := database.DB.Where("email = ?", payload.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Email not found"})
		return
	}

	status := "INACTIVE"
	statusActive := "ACTIVE"
	userToken := ""

	if user.Status == statusActive {
		// First set the status to inactive
		err := database.DB.Model(&user).Where("number = ?", user.Number).Update("status", status).Error
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update user account status"})
			return
		}

		userToken = commons.UUIDGenerator()
		saveUserPasswordToken := models.PasswordReset{
			UserNumber: user.Number,
			Number:     commons.UUIDGenerator(),
			Token:      userToken,
			Status:     status,
		}

		err = database.DB.Save(&saveUserPasswordToken).Error
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to save user password token"})
		}
	} else {
		var passwordResetInfo models.PasswordReset

		if err := database.DB.Where("user_number =  ?", user.Number).Where("status = ?", status).First(&passwordResetInfo).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"message": "Token not found"})
			return
		}

		userToken = passwordResetInfo.Token
	}

	emailService := services.Info{
		Email:       user.Email,
		Token:       userToken,
		MailType:    "Password reset - RB Buildings CRM",
		UserName:    user.FirstName,
		CurrentYear: time.Now().Year(),
		Type:        "password_reset",
	}
	if err := emailService.SendEmail(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to send email"})
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password reset link sent to your email"})
}

func SetPassword(c *gin.Context) {
	var payload models.ResetPassword

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process input"})
		return
	}

	if err := payload.Validate(); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to validate input"})
		return
	}
	token := c.Query("token")
	newPassword := payload.Password
	confirmPassword := payload.ConfirmPassword

	if newPassword != confirmPassword {
		c.JSON(http.StatusForbidden, gin.H{"message": "Passwords do not match"})
		return
	}

	if len(newPassword) < 8 {
		c.JSON(http.StatusForbidden, gin.H{"message": "Password must be at least 8 characters"})
		return
	}

	var passwordReset models.PasswordReset
	if err := database.DB.Where("token = ?", token).First(&passwordReset).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid token", "err": err.Error(), "payload": token})
		return
	}

	if passwordReset.Status == "ACTIVE" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Token has expired. Reset password to get new token"})
		return
	}

	userNumber := passwordReset.UserNumber
	hashedPassword, err := commons.HashPassword(newPassword)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Invalid password"})
		return
	}

	// Update password
	var userPasswordInfo models.UserPassword

	getUserPassword := database.DB.Where("user_number= ?", userNumber).First(&userPasswordInfo)
	if getUserPassword.Error == nil {
		updatePassword := database.DB.Model(&userPasswordInfo).
			Where("user_number= ?", userNumber).Update("user_password", hashedPassword)
		if updatePassword.Error != nil {
			c.JSON(http.StatusNotFound, gin.H{"message": "failed to update password!"})
			return
		}
	} else {
		userPasswordData := models.UserPassword{
			Number:       commons.UUIDGenerator(),
			UserPassword: hashedPassword,
			UserNumber:   userNumber,
		}
		if err := database.DB.Save(&userPasswordData).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "failed to save password"})
			return
		}
	}

	// Update user status
	var user models.User
	updateUserStatus := database.DB.Model(&user).Where("number = ?", userNumber).Update("status", "ACTIVE")
	if updateUserStatus.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "failed to update status"})
		return
	}

	// Update token
	updateToken := database.DB.Model(&passwordReset).Where("number = ?", passwordReset.Number).Update("status", "ACTIVE")
	if updateToken.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "failed to update"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Your account is now active. Log in to your account"})
}

func RefreshAccessToken(c *gin.Context) {
	refreshToken, _ := c.Cookie("refresh_token")

	if refreshToken == "" {
		c.JSON(http.StatusForbidden, gin.H{"message": "Could not refresh access token"})
		return
	}

	_, err := services.ValidateToken(refreshToken)
	if err != nil {
		c.JSON(http.StatusForbidden, gin.H{"message": err.Error()})
		return
	}

	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusForbidden, gin.H{"message": "Unauthorized"})
		return
	}

	accessTokenDetails, err := services.CreateToken(user.Number)
	if err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": err.Error()})
		return
	}

	c.SetCookie("access_token", *accessTokenDetails.Token, 900, "/", os.Getenv("BASE_URL"), false, true)
	c.SetCookie("logged_in", "true", 900, "/", os.Getenv("BASE_URL"), false, false)

	c.JSON(http.StatusOK, gin.H{"status": "success", "token": accessTokenDetails.Token})
}

func LogoutUser(c *gin.Context) {
	refreshToken, _ := c.Cookie("refresh_token")

	if refreshToken == "" {
		c.JSON(http.StatusForbidden, gin.H{"message": "Token is invalid or session has expired"})
		return
	}

	_, err := services.ValidateToken(refreshToken)
	if err != nil {
		c.JSON(http.StatusForbidden, gin.H{"message": err.Error()})
		return
	}

	c.SetCookie("access_token", "", 0, "/", "", false, true)
	c.SetCookie("refresh_token", "", 0, "/", "", false, true)
	c.SetCookie("logged_in", "", 0, "/", "", false, true)

	c.JSON(http.StatusOK, gin.H{"status": "success"})
}

func Profile(c *gin.Context) {
	user, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	userResponse := responses.UserResponse{
		Email:     user.Email,
		Name:      user.FirstName + " " + user.OtherName,
		FirstName: user.FirstName,
		OtherName: user.OtherName,
		Phone:     user.Phone,
	}

	c.JSON(http.StatusOK, gin.H{"data": userResponse})
}
