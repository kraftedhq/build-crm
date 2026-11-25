package middleware

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"rbbuildings.co.uk/crm/commons"
	"rbbuildings.co.uk/crm/pkg/services"
)

func AuthorizeJWT() gin.HandlerFunc {
	return func(c *gin.Context) {
		const BearerSchema = "Bearer "
		authHeader := c.GetHeader("Authorization")

		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Authorization not set",
			})
			return
		}

		tokenString := authHeader[len(BearerSchema):]

		if tokenString == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Bearer not set",
			})
			return
		}

		_, err := services.ValidateToken(tokenString)

		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": fmt.Sprintf("%s", err),
			})
			return
		}
	}
}

func ValidatePermission(auth error, permission string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if auth != nil || permission != "" {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"message": "Invalid authentication or missing permission",
			})

			var allowed = true
			if !allowed {
				c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
					"message": "You don't have permission to access this resource",
				})
				return
			}

			c.Next()
		}
	}
}

func ValidateAdminPermissions() gin.HandlerFunc {
	return func(ctx *gin.Context) {
		user, err := commons.GetUserFromHeader(ctx)
		if err != nil {
			ctx.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
			return
		}

		if user.Role != "ADMIN" && !user.IsAdmin {
			ctx.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "You don't have permission to access this resource"})
			return
		}
	}
}
