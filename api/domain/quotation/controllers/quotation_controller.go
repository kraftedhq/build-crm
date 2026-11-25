package controllers

import (
	"fmt"
	"math"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"rbbuildings.co.uk/crm/commons"
	"rbbuildings.co.uk/crm/domain/customer/models"
	"rbbuildings.co.uk/crm/domain/quotation/api/requests"
	"rbbuildings.co.uk/crm/domain/quotation/api/responses"
	quotationModel "rbbuildings.co.uk/crm/domain/quotation/models"
	"rbbuildings.co.uk/crm/pkg/database"
	"rbbuildings.co.uk/crm/pkg/helpers"
	"rbbuildings.co.uk/crm/pkg/services"
)

func CreateQuotation(c *gin.Context) {
	var payload requests.QuotationRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"message": "Failed to process details payload"})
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

	saveQuotationNumber := quotationModel.QuotationNumber{
		Number: commons.UUIDGenerator(),
	}

	if err := tx.Create(&saveQuotationNumber).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to generate quotation number"})
		return
	}

	generatedQuotationNumber := fmt.Sprintf("QTN-%s%03d", strconv.Itoa(currentYear), saveQuotationNumber.ID)

	buildingHeight, buildingHeightUnits := commons.UnitsConverter(payload.BuildingHeight, payload.BuildingHeightUnits)
	buildingWidth, buildingWidthUnits := commons.UnitsConverter(payload.BuildingWidth, payload.BuildingWidthUnits)

	wallOneHeight, wallOneHeightUnits := commons.UnitsConverter(payload.WallOneHeight, payload.WallOneHeightUnits)
	wallOneWidth, wallOneWidthUnits := commons.UnitsConverter(payload.WallOneLength, payload.WallOneLengthUnits)
	wallOneDoorHeight, wallOneDoorHeightUnits := commons.UnitsConverter(payload.WallOneDoorHeight, payload.WallOneDoorHeightUnits)
	wallOneDoorWidth, wallOneDoorWidthUnits := commons.UnitsConverter(payload.WallOneDoorWidth, payload.WallOneDoorWidthUnits)
	wallTwoHeight, wallTwoHeightUnits := commons.UnitsConverter(payload.WallTwoHeight, payload.WallTwoHeightUnits)
	wallTwoWidth, wallTwoWidthUnits := commons.UnitsConverter(payload.WallTwoLength, payload.WallTwoLengthUnits)
	wallTwoDoorHeight, wallTwoDoorHeightUnits := commons.UnitsConverter(payload.WallTwoDoorHeight, payload.WallTwoDoorHeightUnits)
	wallTwoDoorWidth, wallTwoDoorWidthUnits := commons.UnitsConverter(payload.WallTwoDoorWidth, payload.WallTwoDoorWidthUnits)

	wallThreeHeight, wallThreeHeightUnits := commons.UnitsConverter(payload.WallThreeHeight, payload.WallThreeHeightUnits)
	wallThreeWidth, wallThreeWidthUnits := commons.UnitsConverter(payload.WallThreeLength, payload.WallThreeLengthUnits)
	wallThreeDoorHeight, wallThreeDoorHeightUnits := commons.UnitsConverter(payload.WallThreeDoorHeight, payload.WallThreeDoorHeightUnits)
	wallThreeDoorWidth, wallThreeDoorWidthUnits := commons.UnitsConverter(payload.WallThreeDoorWidth, payload.WallThreeDoorWidthUnits)

	wallFourHeight, wallFourHeightUnits := commons.UnitsConverter(payload.WallFourHeight, payload.WallFourHeightUnits)
	wallFourWidth, wallFourWidthUnits := commons.UnitsConverter(payload.WallFourLength, payload.WallFourLengthUnits)
	wallFourDoorHeight, wallFourDoorHeightUnits := commons.UnitsConverter(payload.WallFourDoorHeight, payload.WallFourDoorHeightUnits)
	wallFourDoorWidth, wallFourDoorWidthUnits := commons.UnitsConverter(payload.WallFourDoorWidth, payload.WallFourDoorWidthUnits)

	baySize := payload.BaySize
	totalBaysInLength := math.Ceil(baySize * payload.NoOfBays)
	buildingLength := math.Ceil(baySize * payload.NoOfBays)
	totalBayQuantity := payload.NoOfBays

	var legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize string

	if baySize == 4.57 {
		legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize = services.Calculate4MBayDimensions(buildingWidth, buildingHeight)
	} else if baySize == 6.1 {
		legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize = services.Calculate6MBayDimensions(buildingWidth, buildingHeight)
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Unsupported bay size"})
		return
	}

	var roofPitch float64
	if payload.RoofShape == "Apex Roof" {
		roofPitch = 12.5
	} else {
		roofPitch = payload.RoofMonoPitchDegrees
	}

	frameQuantity := payload.NoOfBays + 1

	gablePostLength := math.Ceil((2 * buildingHeight) + 2)

	var (
		rafterSectionDepth string
		columnDimension    string
		stiffenerLength    float64
	)
	if strings.Contains(raftersSteelColumnDimensions, "x") && strings.Contains(legColumnDimensions, "x") {
		rafterSectionDepth = strings.Split(raftersSteelColumnDimensions, "x")[0]
		columnDimension = strings.Split(legColumnDimensions, "x")[0]
	} else {
		rafterSectionDepth = "0"
		columnDimension = "0"
	}

	rafterSectionDepthValue := commons.ParseStringToFloat(rafterSectionDepth) / 1000
	finalRafterSectionDepthValue := (rafterSectionDepthValue * 2) + 0.05

	totalRafterMembers := commons.CalculateTotalRafterMembers(frameQuantity, payload.RoofShape)
	totalColumnQuantity := 2*payload.NoOfBays + 2

	columnStiffenerQuantity := totalColumnQuantity * 2
	rafterStiffenerQuantity := totalRafterMembers * 4

	columnDimensionValue := commons.ParseStringToFloat(columnDimension) / 1000

	columnStiffenerLength := columnStiffenerQuantity * columnDimensionValue
	totalStiffenerLength := rafterStiffenerQuantity * rafterSectionDepthValue
	stiffenerLength = columnStiffenerLength + totalStiffenerLength

	rafterLengthValue := commons.CalculateRafterLength(buildingWidth, roofPitch, legColumnDimensions, payload.RoofShape) / 1000
	finalRafterValue := rafterLengthValue * float64(totalRafterMembers)

	var purlinDimensions string
	if payload.BaySize == 4.57 {
		purlinDimensions = "Timber 175mm x 75mm"
	} else {
		purlinDimensions = "Timber 225mm x 75mm"
	}

	purlinRowsPerSide := math.Ceil(rafterLengthValue / commons.PURLIN_SPACING_IN_METRES)

	var totalPurlinRows float64
	if payload.RoofShape == "Apex Roof" {
		totalPurlinRows = purlinRowsPerSide * 2
	} else {
		totalPurlinRows = purlinRowsPerSide
	}

	lengthOfPurlinRow := buildingLength

	purlinQuantity := float64(totalPurlinRows) * lengthOfPurlinRow

	// Wind Bracing
	windBracingRoofQuantity := commons.CalculateBracing(int(payload.NoOfBays))

	var windBracingRoofLength int
	if payload.BaySize == 4.57 {
		windBracingRoofLength = 12
	} else {
		windBracingRoofLength = 15
	}

	windBracingSidesQuantity := commons.CalculateBracing(int(payload.NoOfBays))

	var windBracingSidesLength float64

	if payload.BaySize == 4.57 {
		windBracingSidesLength = 12
	} else {
		windBracingSidesLength = 15
	}

	// Doors
	totalDoors := payload.WallOneDoorQuantity + payload.WallThreeDoorQuantity + payload.WallTwoDoorQuantity + payload.WallFourDoorQuantity
	doorWayPerimeter := (2 * (payload.WallOneDoorHeight + payload.WallTwoDoorHeight + payload.WallThreeDoorHeight + payload.WallFourDoorHeight)) + (1 * (payload.WallOneDoorWidth + payload.WallTwoDoorWidth + payload.WallThreeDoorWidth + payload.WallFourDoorWidth))
	channelQuantity := totalDoors * doorWayPerimeter

	var (
		cleaderRailQuantity float64
		cleaderType         string
	)
	if payload.BaySize == 4.7 {
		cleaderRailQuantity = math.Ceil(buildingWidth * 2)
		cleaderType = "Timber - 75x50mm"
	} else {
		cleaderRailQuantity = math.Ceil(buildingWidth + (buildingWidth*2)*2)
		cleaderType = "Cold-rolled Steel - 100x100x2mm"
	}

	legColumnQuantity := commons.CalculateLegColumnQuantity(int(payload.NoOfBays))
	rafterColumnSteelQuantity := payload.NoOfBays + 2
	totalRafterRestraints := rafterColumnSteelQuantity * 2

	var anglesQuantity int

	if payload.WallOneWallsNeeded == "yes" && payload.WallTwoWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 4
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 2
	} else if payload.WallTwoWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 2
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallThreeWallsNeeded == "yes" && payload.WallTwoWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallTwoWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 1
	}

	if payload.WallOneMaterial == "Stock Boarding" {
		payload.WallOneThickness = "50mm Stock Boarding"
	}
	if payload.WallTwoMaterial == "Stock Boarding" {
		payload.WallTwoThickness = "50mm Stock Boarding"
	}
	if payload.WallThreeMaterial == "Stock Boarding" {
		payload.WallThreeThickness = "50mm Stock Boarding"
	}
	if payload.WallFourMaterial == "Stock Boarding" {
		payload.WallFourThickness = "50mm Stock Boarding"
	}
	if payload.WallFourDoorType != "Sliding Doors" || payload.WallThreeDoorType != "Sliding Doors" || payload.WallTwoDoorType != "Sliding Doors" || payload.WallOneDoorType != "Sliding Doors" {
		payload.SlidingDoorFloorGuidesQuantity = 0
		payload.SlidingDoorTracks = 0
		payload.SlidingDoorWheelsQuantity = 0
	} else {
		payload.SlidingDoorTracks = 2
		payload.SlidingDoorWheelsQuantity = 2
	}

	if payload.SteelFinishType == "Hot Dipped Galvanised" {
		payload.GalvanisingJobQuantity = 1
	}

	// End Plates
	totalMetersOfEndPlateRequired := (float64(totalRafterMembers) * 2) * finalRafterSectionDepthValue
	totalWeightEndPlateWeight := totalMetersOfEndPlateRequired * commons.END_PLATE_WEIGHT

	buildingLength = math.Ceil(baySize * payload.NoOfBays)
	roofCladdingQuantity := math.Ceil(buildingWidth * buildingLength)

	totalEavesBeamCleatQuantity := commons.CalculateEavesBeamCleatWeight(float64(frameQuantity), commons.WEIGHT_PER_EAVES_BEAM_CLEAT)
	totalEavesBeamCleatQuantity = math.Ceil(totalEavesBeamCleatQuantity)
	purlinCleatPlatesQuantity := totalPurlinRows * frameQuantity

	if payload.BaySize == 4.57 {
		payload.TotalRafterRestraints = 0
	} else {
		payload.TotalRafterRestraints = purlinCleatPlatesQuantity
	}

	sideRailsSPacing := commons.SIDE_RAILS_SPACING_IN_METRES

	var (
		elevationsWithCladding             float64
		numberOfSideRailsForElevationOne   float64
		numberOfSideRailsForElevationTwo   float64
		numberOfSideRailsForElevationThree float64
		numberOfSideRailsForElevationFour  float64
	)

	var sideRailsType string
	if payload.BaySize == 4.57 {
		sideRailsType = "125x75mm"
	} else {
		sideRailsType = "150x75mm"
	}

	elevations := []string{
		payload.WallOneCladdingNeeded,
		payload.WallTwoCladdingNeeded,
		payload.WallThreeCladdingNeeded,
		payload.WallFourCladdingNeeded,
	}
	for _, elevation := range elevations {
		if elevation == "yes" {
			elevationsWithCladding++
		}
	}

	if payload.WallOneCladdingNeeded == "yes" {
		numberOfSideRailsForElevationOne = (buildingHeight - payload.WallOneHeight) / sideRailsSPacing
	}
	if payload.WallTwoCladdingNeeded == "yes" {
		numberOfSideRailsForElevationTwo = (buildingHeight - payload.WallTwoHeight) / sideRailsSPacing
	}
	if payload.WallThreeCladdingNeeded == "yes" {
		numberOfSideRailsForElevationThree = (buildingHeight - payload.WallThreeHeight) / sideRailsSPacing
	}
	if payload.WallFourCladdingNeeded == "yes" {
		numberOfSideRailsForElevationFour = (buildingHeight - payload.WallFourHeight) / sideRailsSPacing
	}

	sideRailsQuantity := elevationsWithCladding * (numberOfSideRailsForElevationOne + numberOfSideRailsForElevationTwo + numberOfSideRailsForElevationThree + numberOfSideRailsForElevationFour)
	totalSideRailsLength := (buildingWidth * numberOfSideRailsForElevationOne) + (buildingWidth * numberOfSideRailsForElevationTwo) + (buildingLength * numberOfSideRailsForElevationThree) + (buildingLength * numberOfSideRailsForElevationFour)

	var columnRestraintsQuantity float64
	if payload.BaySize == 6.1 {
		columnRestraintsQuantity = (payload.NoOfBays * 2) * baySize
	}

	saveQuotation := quotationModel.Quotation{
		Number:                         commons.UUIDGenerator(),
		Status:                         payload.Status,
		IssueDate:                      time.Now(),
		GeneratedQuotationNumber:       generatedQuotationNumber,
		BuildingHeight:                 buildingHeight,
		BuildingHeightUnits:            buildingHeightUnits,
		NoOfBays:                       payload.NoOfBays,
		BaySize:                        payload.BaySize,
		BuildingWidth:                  buildingWidth,
		BuildingWidthUnits:             buildingWidthUnits,
		BuildingType:                   payload.BuildingType,
		TotalColumnQuantity:            totalColumnQuantity,
		SteelFinishType:                payload.SteelFinishType,
		SteelPaintColour:               payload.SteelPaintColour,
		RoofShape:                      payload.RoofShape,
		RoofColor:                      payload.RoofColor,
		RoofCladdingMaterial:           payload.RoofCladdingMaterial,
		RidgeType:                      payload.RidgeType,
		BuildingSpan:                   payload.BuildingWidth,
		TotalBaysInLength:              totalBaysInLength,
		BayQuantity:                    math.Ceil(totalBayQuantity),
		Eaves:                          buildingHeight,
		PurlinLength:                   lengthOfPurlinRow,
		PurlinQuantity:                 math.Ceil(purlinQuantity),
		ColumnHeight:                   math.Ceil(buildingWidth * buildingWidth),
		RoofMonoPitchDegrees:           roofPitch,
		RafterLength:                   finalRafterValue,
		LegsSteelColumnLength:          buildingHeight,
		RafterQuantity:                 math.Ceil(rafterColumnSteelQuantity),
		FlooringNeeded:                 payload.FlooringNeeded,
		InternalFlooringWidth:          payload.InternalFlooringWidth,
		InternalFlooringLength:         payload.InternalFlooringLength,
		ExternalFlooringWidth:          payload.ExternalFlooringWidth,
		ExternalFlooringLength:         payload.ExternalFlooringLength,
		RafterStaysPositions:           "Not Specified",
		RafterStayRestraint:            rafterStayRestraint,
		FoundationQuantity:             math.Ceil(legColumnQuantity) + 2,
		FoundationSize:                 foundationSize,
		GutteringType:                  payload.GutteringType,
		EavesBeam:                      payload.NoOfBays,
		WindBracingRoofQuantity:        float64(windBracingRoofQuantity),
		WindBracingSidesQuantity:       float64(windBracingSidesQuantity),
		WindBracingRoofLength:          windBracingRoofLength,
		WindBracingSidesLength:         windBracingSidesLength,
		HeightToEavesOnLength:          buildingHeight,
		BasePlateQuantity:              math.Ceil(legColumnQuantity) + 2,
		ColumnRestraintsQuantity:       math.Ceil(columnRestraintsQuantity),
		CladdingRailLength:             math.Ceil(buildingWidth * totalBaysInLength),
		StiffenersQuantity:             commons.Truncate(stiffenerLength),
		AnglesQuantity:                 anglesQuantity,
		ChannelQuantity:                math.Ceil(channelQuantity),
		SleevesQuantity:                math.Ceil(purlinQuantity),
		TieWiresQuantity:               math.Ceil(payload.NoOfBays * 4),
		FrameQuantity:                  frameQuantity,
		SideRailsSpacing:               commons.SIDE_RAILS_SPACING_IN_METRES,
		SideRailsType:                  sideRailsType,
		SideRailsQuantity:              math.Ceil(sideRailsQuantity),
		SideRailsLength:                totalSideRailsLength,
		SideRailsMaterial:              "Timber",
		PurlinCleatPlatesQuantity:      math.Ceil(purlinCleatPlatesQuantity),
		CleaderRailsLength:             4.2,
		FlashingsQuantity:              0,
		QuantityofCleaderTimbers:       (purlinQuantity / 3),
		SlidingDoorTracks:              payload.SlidingDoorTracks,
		SlidingDoorWheelsQuantity:      payload.SlidingDoorWheelsQuantity,
		SlidingDoorFloorGuidesQuantity: payload.SlidingDoorFloorGuidesQuantity,
		FeedBarrierTopsLength:          payload.NoOfBays,
		FeedBarrierTimberBaseLength:    payload.NoOfBays,
		GalvanisingJobQuantity:         payload.GalvanisingJobQuantity,
		ConcreteWallJoiningCorners:     0,
		ConcreteDimensions:             payload.ConcreteDimensions,
		RaftersSteelColumnType:         raftersSteelColumnDimensions,
		RaftersSteelColumnQuantity:     math.Ceil(rafterColumnSteelQuantity),
		PurlinSystem:                   payload.PurlinSystem,
		LegsSteelColumnType:            legColumnDimensions,
		LegsSteelColumnQuantity:        math.Ceil(legColumnQuantity),
		GablePostSteelColumnType:       gablePostSteelColumnDimensions,
		GablePostLength:                gablePostLength,
		EavesBeamSteelColumnType:       "225x75mm Eaves Beam - Timber",
		TotalEavesBeamQuantity:         math.Ceil(buildingLength * 2),
		EavesBeamLength:                buildingLength,
		TotalEavesBeamLength:           math.Ceil((2 * payload.NoOfBays)),
		TotalRafterRestraints:          payload.RafterQuantity,
		PurlinsType:                    purlinDimensions,
		ErectionServicesNeeded:         payload.ErectionServicesNeeded,
		RoofCladdingQuantity:           roofCladdingQuantity,
		EavesBeamCleatPlatesQuantity:   totalEavesBeamCleatQuantity,
		RoofCladdingColour:             payload.RoofCladdingColour,
		GutteringMaterial:              payload.GutteringMaterial,
		PurlinSpacing:                  commons.PURLIN_SPACING_IN_METRES,
		GutteringQuantity:              math.Ceil(payload.NoOfBays * 2),
		GutteringBrand:                 payload.GutteringBrand,
		GutteringBracketsQuantity:      payload.GutteringBracketsQuantity,
		GutteringDownpipeMaterial:      "Plastic",
		GutteringDownpipeQuantity:      payload.GutteringDownpipeQuantity,
		CladdingMaterial:               payload.CladdingMaterial,
		CladdingDimensions:             payload.CladdingDimensions,
		CladdingQuantity:               payload.CladdingQuantity,
		WallsDimensions:                payload.WallsDimensions,
		WallsQuantity:                  payload.WallsQuantity,
		WallsMaterial:                  payload.WallsMaterial,
		DoorsDimensions:                payload.DoorsDimensions,
		DoorsQuantity:                  payload.DoorsQuantity,
		DoorsMaterial:                  payload.DoorsMaterial,
		BasePlateDimensions:            payload.BasePlateDimensions,
		BasePlateType:                  "300 x 300mm",
		CleatPlateDimensions:           payload.CleatPlateDimensions,
		CleatPlateType:                 payload.CleatPlateType,
		CleatPlateQuantity:             math.Ceil(purlinQuantity * float64(frameQuantity)),
		EndPlateType:                   "Heavy Section Steel",
		EndPlateQuantity:               math.Ceil(totalWeightEndPlateWeight),
		CleaderRailType:                cleaderType,
		CleaderRailQuantity:            cleaderRailQuantity,
		GablePostSteelColumnQuantity:   2,
		RafterRestraintsType:           payload.RafterRestraintsType,
		RafterRestraintsQuantity:       math.Ceil(totalRafterRestraints),
		TotalRafterQuantity:            4,
		HolddownBoltsQuantity:          payload.HolddownBoltsQuantity,
		ConnectionBoltsQuantity:        payload.ConnectionBoltsQuantity,
		MachineryRequired:              payload.MachineryRequired,
		JobLength:                      payload.JobLength,
		MiscellaneousJobQuantity:       payload.MiscellaneousJobQuantity,
		DeliveryCost:                   payload.DeliveryCost,
		NettingQuantity:                payload.NettingQuantity,
		WallOneHeight:                  math.Ceil(wallOneHeight),
		WallOneHeightUnits:             wallOneHeightUnits,
		WallOneLength:                  math.Ceil(wallOneWidth),
		WallOneLengthUnits:             wallOneWidthUnits,
		WallOneCladdingHeight:          payload.WallOneCladdingHeight,
		WallOneCladdingWidth:           payload.WallOneCladdingWidth,
		WallOneThickness:               payload.WallOneThickness,
		WallOneMaterial:                payload.WallOneMaterial,
		WallOneCladdingColour:          payload.WallOneCladdingColour,
		WallOneCladdingType:            payload.WallOneCladdingType,
		WallOneDoorQuantity:            payload.WallOneDoorQuantity,
		WallOneDoorType:                payload.WallOneDoorType,
		WallOneDoorHeight:              math.Ceil(wallOneDoorHeight),
		WallOneDoorHeightUnits:         wallOneDoorHeightUnits,
		WallOneDoorWidth:               math.Ceil(wallOneDoorWidth),
		WallOneDoorWidthUnits:          wallOneDoorWidthUnits,
		WallOneDoorsNeeded:             payload.WallOneDoorsNeeded,
		WallOneWallsNeeded:             payload.WallOneWallsNeeded,
		WallOneCladdingNeeded:          payload.WallOneCladdingNeeded,
		WallOneCantileverNeeded:        payload.WallOneCantileverNeeded,
		WallOneCantilever:              payload.WallOneCantilever,
		WallTwoHeight:                  math.Ceil(wallTwoHeight),
		WallTwoHeightUnits:             wallTwoHeightUnits,
		WallTwoLength:                  math.Ceil(wallTwoWidth),
		WallTwoLengthUnits:             wallTwoWidthUnits,
		WallTwoThickness:               payload.WallTwoThickness,
		WallTwoCladdingWidth:           payload.WallOneCladdingWidth,
		WallTwoCladdingHeight:          payload.WallOneCladdingHeight,
		WallTwoMaterial:                payload.WallTwoMaterial,
		WallTwoCladdingColour:          payload.WallTwoCladdingColour,
		WallTwoCladdingType:            payload.WallTwoCladdingType,
		WallTwoDoorQuantity:            payload.WallTwoDoorQuantity,
		WallTwoDoorType:                payload.WallTwoDoorType,
		WallTwoDoorHeight:              math.Ceil(wallTwoDoorHeight),
		WallTwoDoorHeightUnits:         wallTwoDoorHeightUnits,
		WallTwoDoorWidth:               math.Ceil(wallTwoDoorWidth),
		WallTwoDoorWidthUnits:          wallTwoDoorWidthUnits,
		WallTwoDoorsNeeded:             payload.WallTwoDoorsNeeded,
		WallTwoWallsNeeded:             payload.WallTwoWallsNeeded,
		WallTwoCladdingNeeded:          payload.WallTwoCladdingNeeded,
		WallTwoCantileverNeeded:        payload.WallTwoCantileverNeeded,
		WallTwoCantilever:              payload.WallTwoCantilever,
		WallThreeHeight:                math.Ceil(wallThreeHeight),
		WallThreeHeightUnits:           wallThreeHeightUnits,
		WallThreeLength:                math.Ceil(wallThreeWidth),
		WallThreeLengthUnits:           wallThreeWidthUnits,
		WallThreeCladdingWidth:         payload.WallThreeCladdingWidth,
		WallThreeCladdingHeight:        payload.WallThreeCladdingHeight,
		WallThreeThickness:             payload.WallThreeThickness,
		WallThreeMaterial:              payload.WallThreeMaterial,
		WallThreeCladdingColour:        payload.WallThreeCladdingColour,
		WallThreeCladdingType:          payload.WallThreeCladdingType,
		WallThreeDoorQuantity:          payload.WallThreeDoorQuantity,
		WallThreeDoorType:              payload.WallThreeDoorType,
		WallThreeDoorHeight:            math.Ceil(wallThreeDoorHeight),
		WallThreeDoorHeightUnits:       wallThreeDoorHeightUnits,
		WallThreeDoorWidth:             math.Ceil(wallThreeDoorWidth),
		WallThreeDoorWidthUnits:        wallThreeDoorWidthUnits,
		WallThreeDoorsNeeded:           payload.WallThreeDoorsNeeded,
		WallThreeWallsNeeded:           payload.WallThreeWallsNeeded,
		WallThreeCladdingNeeded:        payload.WallThreeCladdingNeeded,
		WallThreeCantileverNeeded:      payload.WallThreeCantileverNeeded,
		WallThreeCantilever:            payload.WallThreeCantilever,
		WallFourHeight:                 math.Ceil(wallFourHeight),
		WallFourHeightUnits:            wallFourHeightUnits,
		WallFourLength:                 math.Ceil(wallFourWidth),
		WallFourLengthUnits:            wallFourWidthUnits,
		WallFourThickness:              payload.WallFourThickness,
		WallFourMaterial:               payload.WallFourMaterial,
		WallFourCladdingColour:         payload.WallFourCladdingColour,
		WallFourCladdingType:           payload.WallFourCladdingType,
		WallFourDoorQuantity:           payload.WallFourDoorQuantity,
		WallFourDoorType:               payload.WallFourDoorType,
		WallFourDoorHeight:             math.Ceil(wallFourDoorHeight),
		WallFourCladdingHeight:         payload.WallFourCladdingHeight,
		WallFourCladdingWidth:          payload.WallThreeCladdingWidth,
		WallFourDoorHeightUnits:        wallFourDoorHeightUnits,
		WallFourDoorWidth:              math.Ceil(wallFourDoorWidth),
		WallFourDoorWidthUnits:         wallFourDoorWidthUnits,
		WallFourDoorsNeeded:            payload.WallFourDoorsNeeded,
		WallFourWallsNeeded:            payload.WallFourWallsNeeded,
		WallFourCladdingNeeded:         payload.WallFourCladdingNeeded,
		WallFourCantileverNeeded:       payload.WallFourCantileverNeeded,
		WallFourCantilever:             payload.WallFourCantilever,
		MarkUpPercentage:               payload.MarkUpPercentage,
		CustomerNumber:                 saveCustomer.Number,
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

	recipientEmails := []string{
		os.Getenv("SENDER_EMAIL_1"),
		os.Getenv("SENDER_EMAIL_2"),
	}

	for _, email := range recipientEmails {
		emailService := services.Info{
			Email:       email,
			Token:       "",
			MailType:    "CRM - New Quotation Form Entry",
			UserName:    "",
			CurrentYear: time.Now().Year(),
			Type:        "quotation",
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
			NoOfBays:                 quotation.NoOfBays,
			BaySize:                  quotation.BaySize,
			BuildingHeight:           quotation.BuildingHeight,
			BuildingHeightUnits:      quotation.BuildingHeightUnits,
			BuildingWidth:            quotation.BuildingWidth,
			BuildingWidthUnits:       quotation.BuildingWidthUnits,
			RoofShape:                quotation.RoofShape,
			PhoneNumber:              quotation.Customer.PhoneNumber,
			QuotationTotal:           quotation.QuotationTotal,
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
		Number:                         quotation.Number,
		CreatedAt:                      quotation.CreatedAt.String(),
		UpdatedAt:                      quotation.UpdatedAt.String(),
		BaySize:                        quotation.BaySize,
		QuotationTotal:                 quotation.QuotationTotal,
		GeneratedQuotationNumber:       quotation.GeneratedQuotationNumber,
		Customer:                       quotation.Customer.FirstName + " " + quotation.Customer.OtherName,
		PhoneNumber:                    quotation.Customer.PhoneNumber,
		StreetAddress:                  quotation.Customer.StreetAddress,
		Email:                          quotation.Customer.EmailAddress,
		AlternativeStreetAddress:       quotation.Customer.AlternativeStreetAddress,
		PostalCode:                     quotation.Customer.PostalCode,
		City:                           quotation.Customer.City,
		Province:                       quotation.Customer.Province,
		Status:                         quotation.Status,
		BuildingHeight:                 quotation.BuildingHeight,
		BuildingType:                   quotation.BuildingType,
		BuildingHeightUnits:            quotation.BuildingHeightUnits,
		BuildingWidth:                  quotation.BuildingWidth,
		BuildingWidthUnits:             quotation.BuildingWidthUnits,
		PurlinCleatPlatesQuantity:      quotation.PurlinCleatPlatesQuantity,
		LegsSteelColumnLength:          quotation.LegsSteelColumnLength,
		NoOfBays:                       quotation.NoOfBays,
		RoofShape:                      quotation.RoofShape,
		RoofColor:                      quotation.RoofColor,
		SteelFinishType:                quotation.SteelFinishType,
		SteelPaintColour:               quotation.SteelPaintColour,
		RidgeType:                      quotation.RidgeType,
		GutteringType:                  quotation.GutteringType,
		QuantityofCleaderTimbers:       quotation.QuantityofCleaderTimbers,
		EavesBeamCleatPlatesQuantity:   quotation.EavesBeamCleatPlatesQuantity,
		BuildingSpan:                   quotation.BuildingSpan,
		TotalBaysInLength:              quotation.TotalBaysInLength,
		BayQuantity:                    quotation.BayQuantity,
		Eaves:                          quotation.Eaves,
		PurlinSpacing:                  quotation.PurlinSpacing,
		PurlinLength:                   quotation.PurlinLength,
		PurlinQuantity:                 quotation.PurlinQuantity,
		FrameQuantity:                  quotation.FrameQuantity,
		ColumnHeight:                   quotation.ColumnHeight,
		ErectionServicesNeeded:         quotation.ErectionServicesNeeded,
		TotalColumnQuantity:            quotation.TotalColumnQuantity,
		ColumnGirth:                    quotation.ColumnGirth,
		RoofMonoPitchDegrees:           quotation.RoofMonoPitchDegrees,
		RafterLength:                   quotation.RafterLength,
		RafterQuantity:                 quotation.RafterQuantity,
		RafterStaysPositions:           quotation.RafterStaysPositions,
		FoundationQuantity:             quotation.FoundationQuantity,
		FoundationSize:                 quotation.FoundationSize,
		EavesBeam:                      quotation.EavesBeam,
		WindBracingRoofQuantity:        quotation.WindBracingRoofQuantity,
		HeightToEavesOnLength:          quotation.HeightToEavesOnLength,
		ColumnRestraintsQuantity:       quotation.ColumnRestraintsQuantity,
		CladdingRailLength:             quotation.CladdingRailLength,
		StiffenersQuantity:             quotation.StiffenersQuantity,
		AnglesQuantity:                 quotation.AnglesQuantity,
		SleevesQuantity:                quotation.SleevesQuantity,
		TieWiresQuantity:               quotation.TieWiresQuantity,
		SideRailsQuantity:              quotation.SideRailsQuantity,
		SideRailsType:                  quotation.SideRailsType,
		SideRailsSpacing:               quotation.SideRailsSpacing,
		SideRailsMaterial:              quotation.SideRailsMaterial,
		SideRailsLength:                quotation.SideRailsLength,
		CleaderRailsLength:             quotation.CleaderRailsLength,
		FlashingsQuantity:              quotation.FlashingsQuantity,
		Gates:                          quotation.Gates,
		SlidingDoorTracks:              quotation.SlidingDoorTracks,
		WindBracingRoofLength:          quotation.WindBracingRoofLength,
		WindBracingSidesLength:         quotation.WindBracingSidesLength,
		FlooringNeeded:                 quotation.FlooringNeeded,
		InternalFlooringWidth:          quotation.InternalFlooringWidth,
		InternalFlooringLength:         quotation.InternalFlooringLength,
		ChannelDimensions:              quotation.ChannelDimensions,
		ExternalFlooringWidth:          quotation.ExternalFlooringWidth,
		ExternalFlooringLength:         quotation.ExternalFlooringLength,
		SlidingDoorWheelsQuantity:      quotation.SlidingDoorWheelsQuantity,
		SlidingDoorFloorGuidesQuantity: quotation.SlidingDoorFloorGuidesQuantity,
		TotalEavesBeamQuantity:         quotation.TotalEavesBeamQuantity,
		FeedBarrierTopsLength:          quotation.FeedBarrierTopsLength,
		FeedBarrierTimberBaseLength:    quotation.FeedBarrierTimberBaseLength,
		PurlinSystem:                   quotation.PurlinSystem,
		ConcreteWallJoiningCorners:     quotation.ConcreteWallJoiningCorners,
		ConcreteDimensions:             quotation.ConcreteDimensions,
		RaftersSteelColumnType:         quotation.RaftersSteelColumnType,
		RaftersSteelColumnQuantity:     quotation.RaftersSteelColumnQuantity,
		LegsSteelColumnType:            quotation.LegsSteelColumnType,
		LegsSteelColumnQuantity:        quotation.LegsSteelColumnQuantity,
		GablePostSteelColumnType:       quotation.GablePostSteelColumnType,
		GablePostLength:                quotation.GablePostLength,
		WindBracingSidesType:           quotation.WindBracingSidesType,
		WindBracingSidesQuantity:       quotation.WindBracingSidesQuantity,
		EavesBeamSteelColumnType:       quotation.EavesBeamSteelColumnType,
		PurlinsType:                    quotation.PurlinsType,
		RoofCladdingMaterial:           quotation.RoofCladdingMaterial,
		RoofCladdingQuantity:           quotation.RoofCladdingQuantity,
		RoofCladdingColour:             quotation.RoofCladdingColour,
		GutteringMaterial:              quotation.GutteringMaterial,
		GutteringQuantity:              quotation.GutteringQuantity,
		GuterringBrand:                 quotation.GutteringBrand,
		GutteringBracketsQuantity:      quotation.GutteringBracketsQuantity,
		GutteringDownpipeMaterial:      quotation.GutteringDownpipeMaterial,
		GutteringDownpipeQuantity:      quotation.GutteringDownpipeQuantity,
		CladdingMaterial:               quotation.CladdingMaterial,
		CladdingDimensions:             quotation.CladdingDimensions,
		CladdingQuantity:               quotation.CladdingQuantity,
		WallsDimensions:                quotation.WallsDimensions,
		WallsQuantity:                  quotation.WallsQuantity,
		WallsMaterial:                  quotation.WallsMaterial,
		DoorsDimensions:                quotation.DoorsDimensions,
		GalvanisingJobQuantity:         quotation.GalvanisingJobQuantity,
		DoorsQuantity:                  quotation.DoorsQuantity,
		DoorsMaterial:                  quotation.DoorsMaterial,
		BasePlateDimensions:            quotation.BasePlateDimensions,
		BasePlateType:                  quotation.BasePlateType,
		BasePlateQuantity:              quotation.BasePlateQuantity,
		CleatPlateDimensions:           quotation.CleatPlateDimensions,
		CleatPlateType:                 quotation.CleatPlateType,
		CleatPlateQuantity:             quotation.CleatPlateQuantity,
		EndPlateType:                   quotation.EndPlateType,
		EndPlateQuantity:               quotation.EndPlateQuantity,
		GablePostSteelColumnQuantity:   quotation.GablePostSteelColumnQuantity,
		CleaderRailType:                quotation.CleaderRailType,
		CleaderRailQuantity:            quotation.CleaderRailQuantity,
		RafterRestraintsType:           quotation.RafterRestraintsType,
		MarkUpPercentage:               quotation.MarkUpPercentage,
		RafterRestraintsQuantity:       quotation.RafterRestraintsQuantity,
		ChannelQuantity:                quotation.ChannelQuantity,
		HolddownBoltsQuantity:          quotation.HolddownBoltsQuantity,
		ConnectionBoltsQuantity:        quotation.ConnectionBoltsQuantity,
		MachineryRequired:              quotation.MachineryRequired,
		JobLength:                      quotation.JobLength,
		MiscellaneousJobQuantity:       quotation.MiscellaneousJobQuantity,
		DeliveryCost:                   quotation.DeliveryCost,
		NettingQuantity:                quotation.NettingQuantity,
		WallOneHeight:                  quotation.WallOneHeight,
		WallOneHeightUnits:             quotation.WallOneHeightUnits,
		WallOneLength:                  quotation.WallOneLength,
		WallOneLengthUnits:             quotation.WallOneLengthUnits,
		WallOneThickness:               quotation.WallOneThickness,
		WallOneCladdingWidth:           quotation.WallOneCladdingWidth,
		WallOneCladdingHeight:          quotation.WallOneCladdingHeight,
		WallOneMaterial:                quotation.WallOneMaterial,
		WallOneCladdingColour:          quotation.WallOneCladdingColour,
		WallOneCladdingType:            quotation.WallOneCladdingType,
		WallOneDoorQuantity:            quotation.WallOneDoorQuantity,
		WallOneDoorType:                quotation.WallOneDoorType,
		WallOneDoorHeight:              quotation.WallOneDoorHeight,
		WallOneDoorHeightUnits:         quotation.WallOneDoorHeightUnits,
		WallOneDoorWidth:               quotation.WallOneDoorWidth,
		WallOneDoorWidthUnits:          quotation.WallOneDoorWidthUnits,
		WallOneDoorsNeeded:             quotation.WallOneDoorsNeeded,
		WallOneCantileverNeeded:        quotation.WallOneCantileverNeeded,
		WallOneWallsNeeded:             quotation.WallOneWallsNeeded,
		WallOneCladdingNeeded:          quotation.WallOneCladdingNeeded,
		WallOneCantilever:              quotation.WallOneCantilever,
		WallTwoHeight:                  quotation.WallTwoHeight,
		WallTwoHeightUnits:             quotation.WallTwoHeightUnits,
		WallTwoLength:                  quotation.WallTwoLength,
		WallTwoLengthUnits:             quotation.WallTwoLengthUnits,
		WallTwoThickness:               quotation.WallTwoThickness,
		WallTwoMaterial:                quotation.WallTwoMaterial,
		WallTwoCladdingColour:          quotation.WallTwoCladdingColour,
		WallTwoCladdingWidth:           quotation.WallTwoCladdingWidth,
		WallTwoCladdingHeight:          quotation.WallTwoCladdingHeight,
		WallTwoCladdingType:            quotation.WallTwoCladdingType,
		WallTwoDoorQuantity:            quotation.WallTwoDoorQuantity,
		WallTwoDoorType:                quotation.WallTwoDoorType,
		WallTwoDoorHeight:              quotation.WallTwoDoorHeight,
		WallTwoDoorHeightUnits:         quotation.WallTwoDoorHeightUnits,
		WallTwoDoorWidth:               quotation.WallTwoDoorWidth,
		WallTwoDoorWidthUnits:          quotation.WallTwoDoorWidthUnits,
		WallTwoWallsNeeded:             quotation.WallTwoWallsNeeded,
		WallTwoDoorsNeeded:             quotation.WallTwoDoorsNeeded,
		WallTwoCladdingNeeded:          quotation.WallTwoCladdingNeeded,
		WallTwoCantileverNeeded:        quotation.WallTwoCantileverNeeded,
		WallTwoCantilever:              quotation.WallTwoCantilever,
		WallThreeHeight:                quotation.WallThreeHeight,
		WallThreeHeightUnits:           quotation.WallThreeHeightUnits,
		WallThreeLength:                quotation.WallThreeLength,
		WallThreeLengthUnits:           quotation.WallThreeLengthUnits,
		WallThreeThickness:             quotation.WallThreeThickness,
		WallThreeMaterial:              quotation.WallThreeMaterial,
		WallThreeCladdingColour:        quotation.WallThreeCladdingColour,
		WallThreeCladdingType:          quotation.WallThreeCladdingType,
		WallThreeDoorQuantity:          quotation.WallThreeDoorQuantity,
		WallThreeDoorType:              quotation.WallThreeDoorType,
		WallThreeDoorHeight:            quotation.WallThreeDoorHeight,
		WallThreeDoorHeightUnits:       quotation.WallThreeDoorHeightUnits,
		WallThreeDoorWidth:             quotation.WallThreeDoorWidth,
		WallThreeCladdingWidth:         quotation.WallThreeCladdingWidth,
		WallThreeCladdingHeight:        quotation.WallThreeCladdingHeight,
		WallThreeDoorWidthUnits:        quotation.WallThreeDoorWidthUnits,
		WallThreeWallsNeeded:           quotation.WallThreeWallsNeeded,
		WallThreeDoorsNeeded:           quotation.WallThreeDoorsNeeded,
		WallThreeCladdingNeeded:        quotation.WallThreeCladdingNeeded,
		WallThreeCantileverNeeded:      quotation.WallThreeCantileverNeeded,
		WallThreeCantilever:            quotation.WallThreeCantilever,
		WallFourHeight:                 quotation.WallFourHeight,
		WallFourHeightUnits:            quotation.WallFourHeightUnits,
		WallFourLength:                 quotation.WallFourLength,
		WallFourLengthUnits:            quotation.WallFourLengthUnits,
		WallFourThickness:              quotation.WallFourThickness,
		WallFourMaterial:               quotation.WallFourMaterial,
		WallFourCladdingColour:         quotation.WallFourCladdingColour,
		WallFourCladdingType:           quotation.WallFourCladdingType,
		WallFourDoorQuantity:           quotation.WallFourDoorQuantity,
		WallFourDoorType:               quotation.WallFourDoorType,
		WallFourDoorHeight:             quotation.WallFourDoorHeight,
		WallFourDoorHeightUnits:        quotation.WallFourDoorHeightUnits,
		WallFourDoorWidth:              quotation.WallFourDoorWidth,
		WallFourCladdingWidth:          quotation.WallFourCladdingWidth,
		WallFourCladdingHeight:         quotation.WallFourCladdingHeight,
		WallFourDoorWidthUnits:         quotation.WallFourDoorWidthUnits,
		WallFourWallsNeeded:            quotation.WallFourWallsNeeded,
		WallFourDoorsNeeded:            quotation.WallFourDoorsNeeded,
		WallFourCladdingNeeded:         quotation.WallFourCladdingNeeded,
		WallFourCantileverNeeded:       quotation.WallFourCantileverNeeded,
		WallFourCantilever:             quotation.WallFourCantilever,
	}

	c.JSON(http.StatusOK, gin.H{"data": quotationResponse})
}

func DeleteQuotation(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	quotationNumber := c.Param("number")
	var quotation quotationModel.Quotation
	if err := database.DB.Where("number = ?", quotationNumber).First(&quotation).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "quotation not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
			return
		}
	}

	if err := database.DB.Delete(&quotation).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to delete quotation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Quotation deleted successfully"})
}

func FetchQuotationStats(c *gin.Context) {
	_, err := commons.GetUserFromHeader(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	// Fetch invoices with status 'DRAFT'
	var totalDraftQuotations int64
	var draftInvoices []quotationModel.Quotation
	if err := database.DB.Where("status = ?", "DRAFT").Find(&draftInvoices).Count(&totalDraftQuotations).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch new quotation stats"})
		return
	}

	// Fetch invoices with status 'PENDING_REVIEW'
	var totalPendingReview int64
	var pendingReviewQuotations []quotationModel.Quotation
	if err := database.DB.Where("status = ?", "PENDING_REVIEW").Find(&pendingReviewQuotations).Count(&totalPendingReview).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch pending review quotations"})
		return
	}

	// Fetch invoices with status 'PENDING_APROVAL'
	var totalPendingApproval int64
	var pendingApprovalQuotations []quotationModel.Quotation
	if err := database.DB.Where("status = ?", "PENDING_APPROVAL").Find(&pendingApprovalQuotations).Count(&totalPendingApproval).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch pending approval quotations"})
		return
	}

	// Fetch invoices with status 'DEPOSIT_REQUIRED'
	var totalDepositRequired int64
	var depositRequiredQuotations []quotationModel.Quotation
	if err := database.DB.Where("status = ?", "DEPOSIT_REQUIRED").Find(&depositRequiredQuotations).Count(&totalDepositRequired).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch deposit required quotations"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"draft":            totalDraftQuotations,
			"pending_review":   totalPendingReview,
			"pending_approval": totalPendingApproval,
			"deposit_required": totalDepositRequired,
		},
	})
}

func FetchQuotationsByCustomerNumber(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	customerNumber := c.Param("number")
	var quotations []quotationModel.Quotation
	if err := database.DB.Where("customer_number = ?", customerNumber).Preload("Customer").Find(&quotations).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Quotation not found"})
			return
		} else {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
			return
		}
	}

	var quotationResponses []responses.QuotationResponse

	for _, quotation := range quotations {
		quotationResponse := responses.QuotationResponse{
			Number:                   quotation.Number,
			CreatedAt:                quotation.CreatedAt.String(),
			UpdatedAt:                quotation.UpdatedAt.String(),
			GeneratedQuotationNumber: quotation.GeneratedQuotationNumber,
			Status:                   quotation.Status,
			BuildingType:             quotation.BuildingType,
			NoOfBays:                 quotation.NoOfBays,
			BuildingWidth:            quotation.BuildingWidth,
			BuildingWidthUnits:       quotation.BuildingWidthUnits,
			BuildingHeight:           quotation.BuildingHeight,
			BuildingHeightUnits:      quotation.BuildingHeightUnits,
			RoofShape:                quotation.RoofShape,
			QuotationTotal:           quotation.QuotationTotal,
		}

		quotationResponses = append(quotationResponses, quotationResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": quotationResponses})
}

func EditQuotation(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}
	quotationNumber := c.Param("number")

	var payload requests.QuotationRequest
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload", "err": err.Error()})
		return
	}

	var quotation quotationModel.Quotation
	if err := database.DB.Where("number = ?", quotationNumber).First(&quotation).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"message": "Quotation not found"})
			return
		} else {
			database.DB.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotation"})
			return
		}
	}

	var (
		totalBayQuantity      float64
		rafterLengthValue     float64
		purlinQuantity        float64
		windBracingRoofLength int
		columnQuantity        float64
		totalBaysInLength     float64
		sideRailsType         string
		legColumnQuantity     float64
		purlinDimensions      string
		baySize               float64
		cleaderRailQuantity   float64
		cleaderType           string
		purlinSpacing         float64
	)

	buildingHeight, buildingHeightUnits := commons.UnitsConverter(payload.BuildingHeight, payload.BuildingHeightUnits)
	buildingWidth, buildingWidthUnits := commons.UnitsConverter(payload.BuildingWidth, payload.BuildingWidthUnits)

	wallOneHeight, wallOneHeightUnits := commons.UnitsConverter(payload.WallOneHeight, payload.WallOneHeightUnits)
	wallOneWidth, wallOneWidthUnits := commons.UnitsConverter(payload.WallOneLength, payload.WallOneLengthUnits)
	wallOneDoorHeight, wallOneDoorHeightUnits := commons.UnitsConverter(payload.WallOneDoorHeight, payload.WallOneDoorHeightUnits)
	wallOneDoorWidth, wallOneDoorWidthUnits := commons.UnitsConverter(payload.WallOneDoorWidth, payload.WallOneDoorWidthUnits)

	wallTwoHeight, wallTwoHeightUnits := commons.UnitsConverter(payload.WallTwoHeight, payload.WallTwoHeightUnits)
	wallTwoWidth, wallTwoWidthUnits := commons.UnitsConverter(payload.WallTwoLength, payload.WallTwoLengthUnits)
	wallTwoDoorHeight, wallTwoDoorHeightUnits := commons.UnitsConverter(payload.WallTwoDoorHeight, payload.WallTwoDoorHeightUnits)
	wallTwoDoorWidth, wallTwoDoorWidthUnits := commons.UnitsConverter(payload.WallTwoDoorWidth, payload.WallTwoDoorWidthUnits)

	wallThreeHeight, wallThreeHeightUnits := commons.UnitsConverter(payload.WallThreeHeight, payload.WallThreeHeightUnits)
	wallThreeWidth, wallThreeWidthUnits := commons.UnitsConverter(payload.WallThreeLength, payload.WallThreeLengthUnits)
	wallThreeDoorHeight, wallThreeDoorHeightUnits := commons.UnitsConverter(payload.WallThreeDoorHeight, payload.WallThreeDoorHeightUnits)
	wallThreeDoorWidth, wallThreeDoorWidthUnits := commons.UnitsConverter(payload.WallThreeDoorWidth, payload.WallThreeDoorWidthUnits)

	wallFourHeight, wallFourHeightUnits := commons.UnitsConverter(payload.WallFourHeight, payload.WallFourHeightUnits)
	wallFourWidth, wallFourWidthUnits := commons.UnitsConverter(payload.WallFourLength, payload.WallFourLengthUnits)
	wallFourDoorHeight, wallFourDoorHeightUnits := commons.UnitsConverter(payload.WallFourDoorHeight, payload.WallFourDoorHeightUnits)
	wallFourDoorWidth, wallFourDoorWidthUnits := commons.UnitsConverter(payload.WallFourDoorWidth, payload.WallFourDoorWidthUnits)

	if payload.BuildingHeight == 0 {
		buildingHeight = quotation.BuildingHeight
	}
	if payload.BuildingWidth == 0 {
		buildingWidth = quotation.BuildingWidth
	}
	if payload.BaySize == 0 {
		baySize = quotation.BaySize
	} else {
		baySize = payload.BaySize
	}

	if payload.WallOneWallsNeeded == "" {
		payload.WallOneWallsNeeded = quotation.WallOneWallsNeeded
	}
	if payload.WallTwoWallsNeeded == "" {
		payload.WallTwoWallsNeeded = quotation.WallTwoWallsNeeded
	}
	if payload.WallThreeWallsNeeded == "" {
		payload.WallThreeWallsNeeded = quotation.WallThreeWallsNeeded
	}
	if payload.WallFourWallsNeeded == "" {
		payload.WallFourWallsNeeded = quotation.WallFourWallsNeeded
	}
	if payload.LegsSteelColumnType == "" {
		payload.LegsSteelColumnType = quotation.LegsSteelColumnType
	}
	if payload.NoOfBays == 0 {
		payload.NoOfBays = quotation.NoOfBays
	}
	if payload.RoofShape == "" {
		payload.RoofShape = quotation.RoofShape
	}
	if payload.RoofMonoPitchDegrees == 0 {
		payload.RoofMonoPitchDegrees = quotation.RoofMonoPitchDegrees
	}
	if payload.PurlinSpacing == 0 {
		purlinSpacing = quotation.PurlinSpacing
	}

	totalBayQuantity = payload.NoOfBays

	var roofPitch float64
	if payload.RoofShape == "Apex Roof" {
		roofPitch = 12.5
	} else {
		roofPitch = payload.RoofMonoPitchDegrees
	}

	frameQuantity := payload.NoOfBays + 1
	totalRafterMembers := commons.CalculateTotalRafterMembers(frameQuantity, payload.RoofShape)

	rafterLengthValue = commons.CalculateRafterLength(buildingWidth, roofPitch, payload.LegsSteelColumnType, payload.RoofShape) / 1000

	finalRafterValue := rafterLengthValue * float64(totalRafterMembers)

	purlinQuantity = (rafterLengthValue / purlinSpacing)

	windBracingRoofQuantity := commons.CalculateBracing(int(payload.NoOfBays))

	if baySize == 4.57 {
		windBracingRoofLength = 12
	} else {
		windBracingRoofLength = 15
	}

	windBracingSidesQuantity := commons.CalculateBracing(int(payload.NoOfBays))

	var windBracingSidesLength float64

	if baySize == 4.57 {
		windBracingSidesLength = 12
	} else {
		windBracingSidesLength = 15
	}

	if buildingWidth > 15 && buildingHeight > 4.1 {
		payload.TotalRafterRestraints = baySize
	}

	columnQuantity = 2*payload.NoOfBays + 2

	legColumnQuantity = commons.CalculateLegColumnQuantity(int(payload.BayQuantity))

	if baySize == 4.57 {
		purlinDimensions = "Timber 175mm x 75mm"
	} else {
		purlinDimensions = "Timber 225mm x 75mm"
	}

	if baySize == 4.7 {
		cleaderRailQuantity = buildingWidth * 2
		cleaderType = "Timber - 75x50mm"
	} else {
		cleaderRailQuantity = buildingWidth + (buildingWidth*2)*2
		cleaderType = "Cold-rolled Steel - 100x100x2mm"
	}

	rafterColumnSteelQuantity := totalBayQuantity + 2
	frameQuantity = payload.NoOfBays + 1

	totalDoors := payload.WallOneDoorQuantity + payload.WallThreeDoorQuantity + payload.WallTwoDoorQuantity + payload.WallFourDoorQuantity
	doorWayPerimeter := (2 * (payload.WallOneDoorHeight + payload.WallTwoDoorHeight + payload.WallThreeDoorHeight + payload.WallFourDoorHeight)) + (1 * (payload.WallOneDoorWidth + payload.WallTwoDoorWidth + payload.WallThreeDoorWidth + payload.WallFourDoorWidth))
	channelQuantity := totalDoors * (doorWayPerimeter)

	var anglesQuantity int

	if payload.WallOneWallsNeeded == "yes" && payload.WallTwoWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 4
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 2
	} else if payload.WallTwoWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 2
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallThreeWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallOneWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallThreeWallsNeeded == "yes" && payload.WallTwoWallsNeeded == "yes" {
		anglesQuantity = 1
	} else if payload.WallTwoWallsNeeded == "yes" && payload.WallFourWallsNeeded == "yes" {
		anglesQuantity = 1
	}

	commons.SetWallThickness(&payload.WallOneMaterial, &payload.WallOneThickness)
	commons.SetWallThickness(&payload.WallTwoMaterial, &payload.WallTwoThickness)
	commons.SetWallThickness(&payload.WallThreeMaterial, &payload.WallThreeThickness)
	commons.SetWallThickness(&payload.WallFourMaterial, &payload.WallFourThickness)

	commons.SetValues(&payload.WallOneMaterial, &payload.WallOneWallsNeeded, &payload.WallOneDoorType, &payload.WallOneDoorsNeeded, payload.WallOneCantilever, &payload.WallOneCantileverNeeded, &payload.WallOneCladdingType, &payload.WallOneCladdingNeeded)
	commons.SetValues(&payload.WallTwoMaterial, &payload.WallTwoWallsNeeded, &payload.WallTwoDoorType, &payload.WallTwoDoorsNeeded, payload.WallTwoCantilever, &payload.WallTwoCantileverNeeded, &payload.WallTwoCladdingType, &payload.WallTwoCladdingNeeded)
	commons.SetValues(&payload.WallThreeMaterial, &payload.WallThreeWallsNeeded, &payload.WallThreeDoorType, &payload.WallThreeDoorsNeeded, payload.WallThreeCantilever, &payload.WallThreeCantileverNeeded, &payload.WallThreeCladdingType, &payload.WallThreeCladdingNeeded)
	commons.SetValues(&payload.WallFourMaterial, &payload.WallFourWallsNeeded, &payload.WallFourDoorType, &payload.WallFourDoorsNeeded, payload.WallFourCantilever, &payload.WallFourCantileverNeeded, &payload.WallFourCladdingType, &payload.WallFourCladdingNeeded)

	if payload.WallFourDoorType != "Sliding Doors" || payload.WallThreeDoorType != "Sliding Doors" || payload.WallTwoDoorType != "Sliding Doors" || payload.WallOneDoorType != "Sliding Doors" {
		payload.SlidingDoorFloorGuidesQuantity = 0
		payload.SlidingDoorTracks = 0
		payload.SlidingDoorWheelsQuantity = 0
	} else {
		payload.SlidingDoorTracks = 2
		payload.SlidingDoorWheelsQuantity = 2
	}

	gablePostLength := math.Ceil((2 * buildingHeight) + 2)

	buildingLength := math.Ceil(baySize * payload.NoOfBays)

	roofCladdingQuantity := math.Ceil(buildingWidth * buildingLength)
	totalEavesBeamCleatQuantity := commons.CalculateEavesBeamCleatWeight(float64(frameQuantity), commons.WEIGHT_PER_EAVES_BEAM_CLEAT)

	if baySize == 4.57 && payload.SideRailsMaterial == "Timber" {
		sideRailsType = "Timber 125x75mm"
	} else if baySize == 4.57 && payload.SideRailsMaterial == "Cold Steel" {
		sideRailsType = "175x65x1.6mm"
	} else if baySize == 6.1 && payload.SideRailsMaterial == "Timber" {
		sideRailsType = "150x75mm"
	} else if baySize == 6.1 && payload.SideRailsMaterial == "Cold Steel" {
		sideRailsType = "Cold Steel 200x65x1.6mm"
	}

	var sideRailsSPacing float64
	if payload.SideRailsSpacing == 0 {
		sideRailsSPacing = payload.SideRailsSpacing
	}

	var (
		elevationsWithCladding             float64
		numberOfSideRailsForElevationOne   float64
		numberOfSideRailsForElevationTwo   float64
		numberOfSideRailsForElevationThree float64
		numberOfSideRailsForElevationFour  float64
	)

	totalBaysInLength = math.Ceil(baySize * payload.NoOfBays)

	var legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize string

	if baySize == 4.57 {
		legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize = services.Calculate4MBayDimensions(buildingWidth, buildingHeight)
	} else if baySize == 6.1 {
		legColumnDimensions, raftersSteelColumnDimensions, gablePostSteelColumnDimensions, rafterStayRestraint, foundationSize = services.Calculate6MBayDimensions(buildingWidth, buildingHeight)
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Unsupported bay size"})
		return
	}

	elevations := []string{
		payload.WallOneCladdingNeeded,
		payload.WallTwoCladdingNeeded,
		payload.WallThreeCladdingNeeded,
		payload.WallFourCladdingNeeded,
	}
	for _, elevation := range elevations {
		if elevation == "yes" {
			elevationsWithCladding++
		}
	}

	if payload.WallOneCladdingNeeded == "yes" {
		numberOfSideRailsForElevationOne = (buildingHeight - payload.WallOneHeight) / sideRailsSPacing
	}
	if payload.WallTwoCladdingNeeded == "yes" {
		numberOfSideRailsForElevationTwo = (buildingHeight - payload.WallTwoHeight) / sideRailsSPacing
	}
	if payload.WallThreeCladdingNeeded == "yes" {
		numberOfSideRailsForElevationThree = (buildingHeight - payload.WallThreeHeight) / sideRailsSPacing
	}
	if payload.WallFourCladdingNeeded == "yes" {
		numberOfSideRailsForElevationFour = (buildingHeight - payload.WallFourHeight) / sideRailsSPacing
	}

	sideRailsQuantity := elevationsWithCladding * (numberOfSideRailsForElevationOne + numberOfSideRailsForElevationTwo + numberOfSideRailsForElevationThree + numberOfSideRailsForElevationFour)
	totalSideRailsLength := (buildingWidth * numberOfSideRailsForElevationOne) + (buildingWidth * numberOfSideRailsForElevationTwo) + (buildingWidth * numberOfSideRailsForElevationThree) + (buildingWidth * numberOfSideRailsForElevationFour)

	updateQuotation := quotationModel.Quotation{
		Status:                         payload.Status,
		BuildingType:                   payload.BuildingType,
		NoOfBays:                       payload.NoOfBays,
		BuildingHeight:                 buildingHeight,
		BuildingHeightUnits:            buildingHeightUnits,
		BuildingWidth:                  buildingWidth,
		BuildingWidthUnits:             buildingWidthUnits,
		RoofShape:                      payload.RoofShape,
		SteelFinishType:                payload.SteelFinishType,
		SteelPaintColour:               payload.SteelPaintColour,
		RoofCladdingMaterial:           payload.RoofCladdingMaterial,
		RoofColor:                      payload.RoofColor,
		RidgeType:                      payload.RidgeType,
		BuildingSpan:                   payload.BuildingSpan,
		BaySize:                        baySize,
		TotalBaysInLength:              math.Ceil(totalBaysInLength),
		BayQuantity:                    math.Ceil(totalBayQuantity),
		Eaves:                          payload.Eaves,
		PurlinLength:                   payload.PurlinLength,
		PurlinQuantity:                 math.Ceil(purlinQuantity),
		ColumnHeight:                   math.Ceil(buildingWidth * buildingWidth),
		TotalColumnQuantity:            math.Ceil(columnQuantity),
		ColumnGirth:                    payload.ColumnGirth,
		RoofMonoPitchDegrees:           payload.RoofMonoPitchDegrees,
		RafterLength:                   math.Ceil(finalRafterValue),
		RafterQuantity:                 math.Ceil(rafterColumnSteelQuantity),
		QuotationTotal:                 math.Ceil(payload.QuotationTotal),
		RafterStayRestraint:            rafterStayRestraint,
		RafterStaysPositions:           payload.RafterStaysPositions,
		FoundationQuantity:             payload.FoundationQuantity,
		FoundationSize:                 foundationSize,
		GutteringType:                  payload.GutteringType,
		EavesBeam:                      payload.EavesBeam,
		WindBracingRoofQuantity:        float64(windBracingRoofQuantity),
		WindBracingSidesQuantity:       float64(windBracingSidesQuantity),
		WindBracingRoofLength:          windBracingRoofLength,
		WindBracingSidesLength:         windBracingSidesLength,
		HeightToEavesOnLength:          payload.HeightToEavesOnLength,
		BasePlateDimensions:            payload.BasePlateDimensions,
		BasePlateQuantity:              payload.BasePlateQuantity,
		ColumnRestraintsQuantity:       payload.ColumnRestraintsQuantity,
		RafterRestraintsQuantity:       payload.RafterRestraintsQuantity,
		CladdingRailLength:             payload.CladdingRailLength,
		EndPlateQuantity:               payload.EndPlateQuantity,
		CleatPlateQuantity:             math.Ceil(purlinQuantity * float64(frameQuantity)),
		StiffenersQuantity:             payload.StiffenersQuantity,
		AnglesQuantity:                 anglesQuantity,
		SideRailsQuantity:              math.Ceil(sideRailsQuantity),
		SideRailsLength:                totalSideRailsLength,
		SideRailsSpacing:               payload.SideRailsSpacing,
		SideRailsMaterial:              payload.SideRailsMaterial,
		SleevesQuantity:                math.Ceil(purlinQuantity),
		TieWiresQuantity:               math.Ceil(payload.NoOfBays * 4),
		SideRailsType:                  sideRailsType,
		CleaderRailsLength:             payload.CleaderRailsLength,
		ErectionServicesNeeded:         payload.ErectionServicesNeeded,
		FrameQuantity:                  frameQuantity,
		FlashingsQuantity:              payload.FlashingsQuantity,
		PurlinSystem:                   payload.PurlinSystem,
		SlidingDoorTracks:              payload.SlidingDoorTracks,
		SlidingDoorWheelsQuantity:      payload.SlidingDoorWheelsQuantity,
		SlidingDoorFloorGuidesQuantity: payload.SlidingDoorFloorGuidesQuantity,
		FeedBarrierTopsLength:          payload.FeedBarrierTopsLength,
		FeedBarrierTimberBaseLength:    payload.FeedBarrierTimberBaseLength,
		QuantityofCleaderTimbers:       payload.QuantityofCleaderTimbers,
		EavesBeamCleatPlatesQuantity:   commons.Truncate(totalEavesBeamCleatQuantity),
		ConcreteWallJoiningCorners:     payload.ConcreteWallJoiningCorners,
		ConcreteDimensions:             payload.ConcreteDimensions,
		RaftersSteelColumnType:         raftersSteelColumnDimensions,
		RaftersSteelColumnQuantity:     payload.RaftersSteelColumnQuantity,
		LegsSteelColumnType:            legColumnDimensions,
		LegsSteelColumnQuantity:        math.Ceil(legColumnQuantity),
		GablePostSteelColumnType:       gablePostSteelColumnDimensions,
		GablePostLength:                gablePostLength,
		WindBracingSidesType:           windBracingRoofLength,
		EavesBeamSteelColumnType:       payload.EavesBeamSteelColumnType,
		PurlinsType:                    purlinDimensions,
		ChannelDimensions:              payload.ChannelDimensions,
		RoofCladdingQuantity:           roofCladdingQuantity,
		RoofCladdingColour:             payload.RoofCladdingColour,
		GutteringMaterial:              payload.GutteringMaterial,
		GutteringQuantity:              payload.GutteringQuantity,
		GutteringBrand:                 payload.GutteringBrand,
		GutteringBracketsQuantity:      payload.GutteringBracketsQuantity,
		GutteringDownpipeMaterial:      payload.GutteringDownpipeMaterial,
		GutteringDownpipeQuantity:      payload.GutteringDownpipeQuantity,
		GutteringNeeded:                payload.GutteringNeeded,
		CladdingMaterial:               payload.CladdingMaterial,
		CladdingDimensions:             payload.CladdingDimensions,
		CladdingQuantity:               payload.CladdingQuantity,
		WallsDimensions:                payload.WallsDimensions,
		WallsQuantity:                  payload.WallsQuantity,
		WallsMaterial:                  payload.WallsMaterial,
		DoorsDimensions:                payload.DoorsDimensions,
		DoorsQuantity:                  payload.DoorsQuantity,
		DoorsMaterial:                  payload.DoorsMaterial,
		BasePlateType:                  payload.BasePlateType,
		CleatPlateDimensions:           payload.CleatPlateDimensions,
		CleatPlateType:                 payload.CleatPlateType,
		EndPlateType:                   payload.EndPlateType,
		CleaderRailType:                cleaderType,
		CleaderRailQuantity:            math.Ceil(cleaderRailQuantity),
		RafterRestraintsType:           payload.RafterRestraintsType,
		GalvanisingJobQuantity:         payload.GalvanisingJobQuantity,
		ChannelQuantity:                math.Ceil(channelQuantity),
		HolddownBoltsQuantity:          payload.HolddownBoltsQuantity,
		ConnectionBoltsQuantity:        payload.ConnectionBoltsQuantity,
		MachineryRequired:              payload.MachineryRequired,
		JobLength:                      payload.JobLength,
		FlooringNeeded:                 payload.FlooringNeeded,
		InternalFlooringWidth:          payload.InternalFlooringWidth,
		InternalFlooringLength:         payload.InternalFlooringLength,
		ExternalFlooringWidth:          payload.ExternalFlooringWidth,
		ExternalFlooringLength:         payload.ExternalFlooringLength,
		MiscellaneousJobQuantity:       payload.MiscellaneousJobQuantity,
		DeliveryCost:                   payload.DeliveryCost,
		NettingQuantity:                payload.NettingQuantity,
		WallOneHeight:                  math.Ceil(wallOneHeight),
		WallOneHeightUnits:             wallOneHeightUnits,
		WallOneLength:                  math.Ceil(wallOneWidth),
		WallOneLengthUnits:             wallOneWidthUnits,
		WallOneThickness:               payload.WallOneThickness,
		WallOneMaterial:                payload.WallOneMaterial,
		WallOneCladdingColour:          payload.WallOneCladdingColour,
		WallOneCladdingType:            payload.WallOneCladdingType,
		WallOneDoorQuantity:            payload.WallOneDoorQuantity,
		WallOneDoorType:                payload.WallOneDoorType,
		WallOneDoorHeight:              math.Ceil(wallOneDoorHeight),
		WallOneDoorHeightUnits:         wallOneDoorHeightUnits,
		WallOneDoorWidth:               math.Ceil(wallOneDoorWidth),
		WallOneDoorWidthUnits:          wallOneDoorWidthUnits,
		WallOneDoorsNeeded:             payload.WallOneDoorsNeeded,
		WallOneCladdingWidth:           payload.WallOneCladdingWidth,
		WallOneCladdingHeight:          payload.WallOneCladdingHeight,
		WallOneWallsNeeded:             payload.WallOneWallsNeeded,
		WallOneCladdingNeeded:          payload.WallOneCladdingNeeded,
		WallOneCantileverNeeded:        payload.WallOneCantileverNeeded,
		WallTwoDoorsNeeded:             payload.WallTwoDoorsNeeded,
		WallTwoWallsNeeded:             payload.WallTwoWallsNeeded,
		WallTwoCladdingNeeded:          payload.WallTwoCladdingNeeded,
		WallThreeDoorsNeeded:           payload.WallThreeDoorsNeeded,
		WallThreeWallsNeeded:           payload.WallThreeWallsNeeded,
		WallThreeCladdingNeeded:        payload.WallThreeCladdingNeeded,
		WallFourDoorsNeeded:            payload.WallFourDoorsNeeded,
		WallFourWallsNeeded:            payload.WallFourWallsNeeded,
		WallFourCladdingNeeded:         payload.WallFourCladdingNeeded,
		WallOneCantilever:              payload.WallOneCantilever,
		WallTwoHeight:                  math.Ceil(wallTwoHeight),
		WallTwoHeightUnits:             wallTwoHeightUnits,
		WallTwoLength:                  math.Ceil(wallTwoWidth),
		WallTwoLengthUnits:             wallTwoWidthUnits,
		WallTwoThickness:               payload.WallTwoThickness,
		WallTwoMaterial:                payload.WallTwoMaterial,
		WallTwoCladdingColour:          payload.WallTwoCladdingColour,
		WallTwoCladdingWidth:           payload.WallTwoCladdingWidth,
		WallTwoCladdingHeight:          payload.WallTwoCladdingHeight,
		WallTwoCladdingType:            payload.WallTwoCladdingType,
		WallTwoDoorQuantity:            payload.WallTwoDoorQuantity,
		WallTwoDoorType:                payload.WallTwoDoorType,
		WallTwoDoorHeight:              math.Ceil(wallTwoDoorHeight),
		WallTwoDoorHeightUnits:         wallTwoDoorHeightUnits,
		WallTwoDoorWidth:               math.Ceil(wallTwoDoorWidth),
		WallTwoDoorWidthUnits:          wallTwoDoorWidthUnits,
		WallTwoCantileverNeeded:        payload.WallTwoCantileverNeeded,
		WallTwoCantilever:              payload.WallTwoCantilever,
		WallThreeHeight:                math.Ceil(wallThreeHeight),
		WallThreeHeightUnits:           wallThreeHeightUnits,
		WallThreeLength:                math.Ceil(wallThreeWidth),
		WallThreeLengthUnits:           wallThreeWidthUnits,
		WallThreeThickness:             payload.WallThreeThickness,
		WallThreeMaterial:              payload.WallThreeMaterial,
		WallThreeCladdingColour:        payload.WallThreeCladdingColour,
		WallThreeCladdingType:          payload.WallThreeCladdingType,
		WallThreeDoorQuantity:          payload.WallThreeDoorQuantity,
		WallThreeCladdingWidth:         payload.WallThreeCladdingWidth,
		WallThreeCladdingHeight:        payload.WallThreeCladdingHeight,
		WallThreeDoorType:              payload.WallThreeDoorType,
		WallThreeDoorHeight:            math.Ceil(wallThreeDoorHeight),
		WallThreeDoorHeightUnits:       wallThreeDoorHeightUnits,
		WallThreeDoorWidth:             math.Ceil(wallThreeDoorWidth),
		WallThreeDoorWidthUnits:        wallThreeDoorWidthUnits,
		WallThreeCantileverNeeded:      payload.WallThreeCantileverNeeded,
		WallThreeCantilever:            payload.WallThreeCantilever,
		WallFourHeight:                 math.Ceil(wallFourHeight),
		WallFourHeightUnits:            wallFourHeightUnits,
		WallFourLength:                 math.Ceil(wallFourWidth),
		WallFourLengthUnits:            wallFourWidthUnits,
		WallFourThickness:              payload.WallFourThickness,
		WallFourMaterial:               payload.WallFourMaterial,
		WallFourCladdingColour:         payload.WallFourCladdingColour,
		WallFourCladdingWidth:          payload.WallFourCladdingWidth,
		WallFourCladdingHeight:         payload.WallFourCladdingHeight,
		WallFourCladdingType:           payload.WallFourCladdingType,
		WallFourDoorQuantity:           payload.WallFourDoorQuantity,
		WallFourDoorType:               payload.WallFourDoorType,
		WallFourDoorHeight:             math.Ceil(wallFourDoorHeight),
		WallFourDoorHeightUnits:        wallFourDoorHeightUnits,
		WallFourDoorWidth:              math.Ceil(wallFourDoorWidth),
		WallFourDoorWidthUnits:         wallFourDoorWidthUnits,
		WallFourCantileverNeeded:       payload.WallFourCantileverNeeded,
		WallFourCantilever:             payload.WallFourCantilever,
	}

	if err := database.DB.Model(&quotation).Where("number = ?", quotationNumber).Updates(&updateQuotation).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update quotation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Quotation has been updated successfully"})
}

func SearchQuotationByQuotationNumber(c *gin.Context) {
	if _, err := commons.GetUserFromHeader(c); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	quotationNumber := c.Query("query")
	if quotationNumber == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "query parameter is required"})
		return
	}

	var quotations []quotationModel.Quotation
	if err := database.DB.Where("generated_quotation_number ILIKE ?", "%"+quotationNumber+"%").Preload("Customer").Find(&quotations).Order("created_at DESC").Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Failed to fetch quotations"})
		return
	}

	var quotationResponses []responses.QuotationResponse
	for _, quotation := range quotations {
		quotationResponse := responses.QuotationResponse{
			Number:                   quotation.Number,
			GeneratedQuotationNumber: quotation.GeneratedQuotationNumber,
			Customer:                 quotation.Customer.FirstName + " " + quotation.Customer.OtherName,
			Status:                   quotation.Status,
			BuildingType:             quotation.BuildingType,
			NoOfBays:                 quotation.NoOfBays,
			BuildingHeight:           quotation.BuildingHeight,
			BuildingHeightUnits:      quotation.BuildingHeightUnits,
			BuildingWidth:            quotation.BuildingWidth,
			BuildingWidthUnits:       quotation.BuildingWidthUnits,
			RoofShape:                quotation.RoofShape,
			PhoneNumber:              quotation.Customer.PhoneNumber,
			QuotationTotal:           quotation.QuotationTotal,
		}

		quotationResponses = append(quotationResponses, quotationResponse)
	}

	c.JSON(http.StatusOK, gin.H{"data": quotationResponses, "total": len(quotationResponses)})

}
