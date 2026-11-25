package commons

import (
	"errors"
	"fmt"
	"math"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/alexedwards/argon2id"
	"github.com/gin-gonic/gin"
	uuid "github.com/satori/go.uuid"
	"rbbuildings.co.uk/crm/domain/auth/models"
	"rbbuildings.co.uk/crm/pkg/database"
)

func Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "All systems are healthy."})
}

func RouteNotFound(c *gin.Context) {
	c.JSON(http.StatusNotFound, gin.H{"message": "Route not found"})
}

func UUIDGenerator() string {
	u := uuid.NewV4().String()
	return strings.ReplaceAll(u, "-", "")
}

func ComparePassword(hashedPassword, password string) (bool, error) {
	match, err := argon2id.ComparePasswordAndHash(password, hashedPassword)
	if err != nil {
		return false, err
	}
	if !match {
		return false, errors.New("password does not match")
	}

	return true, nil
}

func HashPassword(password string) (string, error) {
	hashedPassword, err := argon2id.CreateHash(password, argon2id.DefaultParams)
	if err != nil {
		return "", errors.New("failed to hash password")
	}

	return hashedPassword, nil
}

func GetUserFromHeader(c *gin.Context) (*models.User, error) {
	if value, exists := c.Get("authenticatedUser"); exists {
		if user, ok := value.(*models.User); ok {
			return user, nil
		}
	}

	userNumber := strings.TrimSpace(c.GetHeader("User-Number"))
	if userNumber == "" {
		return nil, errors.New("User-Number not set")
	}

	var user models.User
	if err := database.DB.Where("number = ?", userNumber).First(&user).Error; err != nil {
		return nil, err
	}

	return &user, nil
}

func ParseDate(dateString string) time.Time {
	const layout = "2006-01-02"
	parsedTime, _ := time.Parse(layout, dateString)

	return parsedTime
}

func DecimalFormatter(number float64) float64 {
	formattedStr := fmt.Sprintf("%.3f", number)
	formattedNum, _ := strconv.ParseFloat(formattedStr, 64)
	return formattedNum
}

func UnitsConverter(value float64, units string) (float64, string) {
	if units == "Feet" {
		return DecimalFormatter(value * 0.3048), "Metres"
	}
	return value, units
}

func RoundToDecimalPlaces(value float64, decimalPlaces int) float64 {
	factor := math.Pow(10, float64(decimalPlaces))
	return math.Round(value*factor) / factor
}

func CalculateCladdingHeight(wallsNeeded string, wallHeight, buildingHeight float64) float64 {
	if wallsNeeded == "yes" {
		return buildingHeight - wallHeight
	}
	return buildingHeight
}

func SetWallThickness(material, thickness *string) {
	if *material == "Stock Boarding" {
		*thickness = "50mm Stock Boarding"
	}
}

func SetValues(wallMaterial, wallsNeeded, doorType, doorsNeeded *string, cantilever float64, cantileverNeeded *string, claddingMaterial, claddingNeeded *string) {
	if *wallMaterial != "" {
		*wallsNeeded = "yes"
	}
	if *doorType != "" {
		*doorsNeeded = "yes"
	}
	if cantilever != 0 {
		*cantileverNeeded = "yes"
	}
	if *claddingMaterial != "" {
		*claddingNeeded = "yes"
	}
}

func CalculateLegColumnQuantity(bays int) float64 {
	if bays < 1 {
		return 0
	}

	totalLegColumns := 2 * (bays + 1)
	return float64(totalLegColumns)
}

func CalculateTotalRafterMembers(frameQuantity float64, roofShape string) float64 {
	var totalRafterMembers float64
	if roofShape == "Apex Roof" {
		totalRafterMembers = frameQuantity * 2
	} else {
		totalRafterMembers = frameQuantity
	}

	return totalRafterMembers
}

func CalculateBracing(bays int) int {
	minimum := 2
	var numberOfBays int
	if bays <= 10 {
		return minimum
	} else {
		numberOfBays = (bays / 10)
	}

	result := (numberOfBays * 2) + minimum
	return result
}

func Truncate(f float64) float64 {
	truncated := math.Trunc(f*100) / 100
	return truncated
}

func CalculateEavesBeamCleatWeight(frameQuantity float64, weightPerEavesBeamCleat float64) float64 {
	cleatQuantity := frameQuantity * 2
	eavesBeamCleatPlateTotalWeight := cleatQuantity * weightPerEavesBeamCleat
	return eavesBeamCleatPlateTotalWeight
}

func ParseStringToFloat(value string) float64 {
	result, _ := strconv.ParseFloat(value, 64)
	return result
}

func CalculateRafterLength(span, roofPitch float64, legColumnDimensions string, roofShape string) float64 {
	columnGirth := strings.Split(legColumnDimensions, "x")

	girthValue := ParseStringToFloat(columnGirth[0])

	roofPitchInRadians := roofPitch * (math.Pi / 180)

	cosRoofPitch := math.Cos(roofPitchInRadians)

	spanInMillimetres := span * 1000

	if roofShape == "Apex Roof" {
		return (spanInMillimetres / (2 * cosRoofPitch)) - girthValue
	} else {
		return (spanInMillimetres / cosRoofPitch) - girthValue
	}
}
