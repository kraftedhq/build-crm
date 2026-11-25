package middleware

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"rbbuildings.co.uk/crm/commons"
	"rbbuildings.co.uk/crm/pkg/services"
)

func AuthorizeJWT() gin.HandlerFunc {
	return func(c *gin.Context) {
		const bearerSchema = "Bearer "
		authHeader := strings.TrimSpace(c.GetHeader("Authorization"))

		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Authorization not set"})
			return
		}
		if !strings.HasPrefix(authHeader, bearerSchema) {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Bearer not set"})
			return
		}

		tokenString := strings.TrimSpace(strings.TrimPrefix(authHeader, bearerSchema))
		if tokenString == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Bearer not set"})
			return
		}

		tokenDetails, err := services.ValidateToken(tokenString)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": fmt.Sprintf("%s", err)})
			return
		}

		userNumber := strings.TrimSpace(c.GetHeader("User-Number"))
		if userNumber == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "User-Number not set"})
			return
		}
		if tokenDetails.UserNumber != userNumber {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Token and user do not match"})
			return
		}

		user, err := commons.GetUserFromHeader(c)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
			return
		}

		c.Set("authenticatedUser", user)
		c.Set("userNumber", user.Number)
		c.Next()
	}
}

func ValidatePermission(auth error, permission string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if auth != nil || permission != "" {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"message": "Invalid authentication or missing permission",
			})

			allowed := true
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

		ctx.Next()
	}
}
