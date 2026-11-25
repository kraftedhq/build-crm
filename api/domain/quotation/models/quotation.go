package models

import (
	"time"

	"gorm.io/gorm"
	"rbbuildings.co.uk/crm/domain/customer/models"
)

type Quotation struct {
	gorm.Model
	Number                         string          `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	FirstName                      string          `json:"first_name" `
	OtherName                      string          `json:"other_name" `
	EmailAddress                   string          `json:"email_address"`
	Status                         string          `gorm:"default:DRAFT" json:"status"`
	PhoneNumber                    string          `json:"phone_number"`
	AlternativeStreetAddress       string          `json:"alternative_street_address"`
	StreetAddress                  string          `json:"street_address" `
	City                           string          `json:"city"`
	Province                       string          `json:"province"`
	PostalCode                     string          `json:"postal_code"`
	BuildingType                   string          `json:"building_type" validate:"required"`
	BuildingHeight                 float64         `json:"building_height"`
	BuildingHeightUnits            string          `json:"building_height_units"`
	BuildingWidth                  float64         `json:"building_width"`
	BuildingWidthUnits             string          `json:"building_width_units"`
	RoofShape                      string          `json:"roof_shape"`
	TotalColumnQuantity            float64         `json:"total_column_quantity"`
	BaySize                        float64         `json:"bay_size"`
	SteelFinishType                string          `json:"steel_finish_type"`
	SteelPaintColour               string          `json:"steel_paint_colour"`
	GalvanisingJobQuantity         float64         `json:"galvanising_job_quantity"`
	RoofCladdingMaterial           string          `json:"roof_cladding_material"`
	RoofColor                      string          `json:"roof_color"`
	IssueDate                      time.Time       `json:"issue_date"`
	ErectionServicesNeeded         string          `json:"erection_services_needed" validate:"oneof=yes no"`
	RidgeType                      string          `json:"ridge_type"`
	BuildingSpan                   float64         `json:"building_span"`
	NoOfBays                       float64         `json:"no_of_bays"`
	QuantityofCleaderTimbers       float64         `json:"quantity_of_cleader_timbers"`
	WallOneHeight                  float64         `json:"wall_one_height"`
	WallOneHeightUnits             string          `json:"wall_one_height_units"`
	WallOneLength                  float64         `json:"wall_one_length"`
	WallOneLengthUnits             string          `json:"wall_one_length_units"`
	WallOneThickness               string          `json:"wall_one_thickness"`
	WallOneMaterial                string          `json:"wall_one_material"`
	WallOneCladdingColour          string          `json:"wall_one_cladding_colour"`
	WallOneCladdingType            string          `json:"wall_one_cladding_type"`
	WallOneCladdingWidth           float64         `json:"wall_one_cladding_width"`
	WallOneCladdingHeight          float64         `json:"wall_one_cladding_height"`
	WallOneDoorQuantity            float64         `json:"wall_one_door_quantity"`
	WallOneDoorType                string          `json:"wall_one_door_type"`
	WallOneDoorHeight              float64         `json:"wall_one_door_height"`
	WallOneDoorHeightUnits         string          `json:"wall_one_door_height_units"`
	WallOneDoorWidth               float64         `json:"wall_one_door_width"`
	WallOneDoorWidthUnits          string          `json:"wall_one_door_width_units"`
	WallOneWallsNeeded             string          `json:"wall_one_walls_needed" validate:"oneof=yes no"`
	WallOneDoorsNeeded             string          `json:"wall_one_doors_needed" validate:"oneof=yes no"`
	WallOneCladdingNeeded          string          `json:"wall_one_cladding_needed" validate:"oneof=yes no"`
	WallTwoWallsNeeded             string          `json:"wall_two_walls_needed" validate:"oneof=yes no"`
	WallTwoDoorsNeeded             string          `json:"wall_two_doors_needed" validate:"oneof=yes no"`
	WallTwoCladdingNeeded          string          `json:"wall_two_cladding_needed" validate:"oneof=yes no"`
	WallThreeWallsNeeded           string          `json:"wall_three_walls_needed" validate:"oneof=yes no"`
	WallThreeDoorsNeeded           string          `json:"wall_three_doors_needed" validate:"oneof=yes no"`
	WallThreeCladdingNeeded        string          `json:"wall_three_cladding_needed" validate:"oneof=yes no"`
	WallThreeCladdingWidth         float64         `json:"wall_three_cladding_width"`
	WallThreeCladdingHeight        float64         `json:"wall_three_cladding_height"`
	WallFourWallsNeeded            string          `json:"wall_four_walls_needed" validate:"oneof=yes no"`
	WallFourDoorsNeeded            string          `json:"wall_four_doors_needed" validate:"oneof=yes no"`
	WallFourCladdingNeeded         string          `json:"wall_four_cladding_needed" validate:"oneof=yes no"`
	WallOneCantileverNeeded        string          `json:"wall_one_cantilever_needed" validate:"oneof=yes no"`
	WallOneCantilever              float64         `json:"wall_one_cantilever"`
	WallOneCantileverUnits         string          `json:"wall_one_cantilever_units"`
	WallTwoHeight                  float64         `json:"wall_two_height"`
	WallTwoHeightUnits             string          `json:"wall_two_height_units"`
	WallTwoLength                  float64         `json:"wall_two_length"`
	WallTwoLengthUnits             string          `json:"wall_two_length_units"`
	WallTwoThickness               string          `json:"wall_two_thickness"`
	WallTwoMaterial                string          `json:"wall_two_material"`
	WallTwoCladdingColour          string          `json:"wall_two_cladding_colour"`
	WallTwoCladdingType            string          `json:"wall_two_cladding_type"`
	WallTwoCladdingHeight          float64         `json:"wall_two_cladding_height"`
	WallTwoCladdingWidth           float64         `json:"wall_two_cladding_width"`
	WallTwoDoorQuantity            float64         `json:"wall_two_door_quantity"`
	WallTwoDoorType                string          `json:"wall_two_door_type"`
	WallTwoDoorHeight              float64         `json:"wall_two_door_height"`
	WallTwoDoorHeightUnits         string          `json:"wall_two_door_height_units"`
	WallTwoDoorWidth               float64         `json:"wall_two_door_width"`
	WallTwoDoorWidthUnits          string          `json:"wall_two_door_width_units"`
	WallTwoCantileverNeeded        string          `json:"wall_two_cantilever_needed" validate:"oneof=yes no"`
	WallTwoCantilever              float64         `json:"wall_two_cantilever"`
	WallTwoCantileverUnits         string          `json:"wall_two_cantilever_units"`
	WallThreeHeight                float64         `json:"wall_three_height"`
	WallThreeHeightUnits           string          `json:"wall_three_height_units"`
	WallThreeLength                float64         `json:"wall_three_length"`
	WallThreeLengthUnits           string          `json:"wall_three_length_units"`
	WallThreeThickness             string          `json:"wall_three_thickness"`
	WallThreeMaterial              string          `json:"wall_three_material"`
	WallThreeCladdingColour        string          `json:"wall_three_cladding_colour"`
	WallThreeCladdingType          string          `json:"wall_three_cladding_type"`
	WallThreeDoorQuantity          float64         `json:"wall_three_door_quantity"`
	WallThreeDoorType              string          `json:"wall_three_door_type"`
	WallThreeDoorHeight            float64         `json:"wall_three_door_height"`
	WallThreeDoorHeightUnits       string          `json:"wall_three_door_height_units"`
	WallThreeDoorWidth             float64         `json:"wall_three_door_width"`
	WallThreeDoorWidthUnits        string          `json:"wall_three_door_width_units"`
	WallThreeCantileverNeeded      string          `json:"wall_three_cantilever_needed" validate:"oneof=yes no"`
	WallThreeCantilever            float64         `json:"wall_three_cantilever"`
	WallThreeCantileverUnits       string          `json:"wall_three_cantilever_units"`
	WallFourHeight                 float64         `json:"wall_four_height"`
	WallFourHeightUnits            string          `json:"wall_four_height_units"`
	WallFourLength                 float64         `json:"wall_four_length"`
	WallFourLengthUnits            string          `json:"wall_four_length_units"`
	WallFourThickness              string          `json:"wall_four_thickness"`
	WallFourMaterial               string          `json:"wall_four_material"`
	WallFourCladdingColour         string          `json:"wall_four_cladding_colour"`
	WallFourCladdingHeight         float64         `json:"wall_four_cladding_height"`
	WallFourCladdingWidth          float64         `json:"wall_four_cladding_width"`
	WallFourCladdingType           string          `json:"wall_four_cladding_type"`
	WallFourDoorQuantity           float64         `json:"wall_four_door_quantity"`
	PurlinCleatPlatesQuantity      float64         `json:"purlin_cleat_plates_quantity"`
	WallFourDoorType               string          `json:"wall_four_door_type"`
	WallFourDoorHeight             float64         `json:"wall_four_door_height"`
	WallFourDoorHeightUnits        string          `json:"wall_four_door_height_units"`
	WallFourDoorWidth              float64         `json:"wall_four_door_width"`
	WallFourDoorWidthUnits         string          `json:"wall_four_door_width_units"`
	WallFourCantileverNeeded       string          `json:"wall_four_cantilever_needed" validate:"oneof=yes no"`
	WallFourCantilever             float64         `json:"wall_four_cantilever"`
	WallFourCantileverUnits        string          `json:"wall_four_cantilever_units"`
	GeneratedQuotationNumber       string          `json:"generated_quotation_number"`
	TotalBaysInLength              float64         `json:"total_bays_in_length"`
	BayQuantity                    float64         `json:"bay_quantity"`
	Eaves                          float64         `json:"eaves"`
	PurlinSpacing                  float64         `json:"purlin_spacing"`
	PurlinLength                   float64         `json:"purlin_length"`
	QuotationTotal                 float64         `json:"quotation_total"`
	MarkUpPercentage               float64         `json:"mark_up_percentage"`
	PurlinQuantity                 float64         `json:"purlin_quantity"`
	ColumnHeight                   float64         `json:"column_height"`
	ColumnGirth                    float64         `json:"column_girth"`
	RoofMonoPitchDegrees           float64         `json:"roof_mono_pitch_degrees"`
	RafterLength                   float64         `json:"rafter_length"`
	RafterQuantity                 float64         `json:"rafter_quantity"`
	RafterStaysPositions           string          `json:"rafter_stays_positions"`
	RafterStayRestraint            string          `json:"rafter_stay_restraint"`
	FoundationQuantity             float64         `json:"foundation_quantity"`
	FoundationSize                 string          `json:"foundation_size"`
	GutteringType                  string          `json:"guttering_type"`
	EavesBeam                      float64         `json:"eaves_beam"`
	WindBracingRoofQuantity        float64         `json:"wind_bracing_roof_quantity"`
	WindBracingRoofLength          int             `json:"wind_bracing_roof_length"`
	WindBracingSidesLength         float64         `json:"wind_bracing_sides_length"`
	WindBracingSidesQuantity       float64         `json:"wind_bracing_sides_quantity"`
	HeightToEavesOnLength          float64         `json:"height_to_eaves_on_length"`
	ColumnRestraintsQuantity       float64         `json:"column_restraints_quantity"`
	CladdingRailLength             float64         `json:"cladding_rail_length"`
	StiffenersQuantity             float64         `json:"stiffeners_quantity"`
	AnglesQuantity                 int             `json:"angles_quantity"`
	SleevesQuantity                float64         `json:"sleeves_quantity"`
	PurlinSystem                   string          `json:"purlin_system"`
	TieWiresQuantity               float64         `json:"tie_wires_quantity"`
	CleaderRailsLength             float64         `json:"cleader_rails_length"`
	FlashingsQuantity              float64         `json:"flashings_quantity"`
	Gates                          float64         `json:"gates"`
	FrameQuantity                  float64         `json:"frame_quantity"`
	SlidingDoorTracks              float64         `json:"sliding_door_tracks_quantity"`
	SlidingDoorWheelsQuantity      float64         `json:"sliding_door_wheels_quantity"`
	ChannelDimensions              string          `json:"channel_dimensions"`
	SlidingDoorFloorGuidesQuantity float64         `json:"sliding_door_floor_guides_quantity"`
	FeedBarrierTopsLength          float64         `json:"feed_barrier_tops_length"`
	FeedBarrierTimberBaseLength    float64         `json:"feed_barrier_timber_base_length"`
	ConcreteWallJoiningCorners     float64         `json:"concrete_joining_corners"`
	ConcreteDimensions             string          `json:"concrete_dimensions"`
	RaftersSteelColumnType         string          `json:"rafters_steel_column_type"`
	RaftersSteelColumnQuantity     float64         `json:"rafters_steel_column_quantity"`
	LegsSteelColumnType            string          `json:"legs_steel_column_type"`
	LegsSteelColumnQuantity        float64         `json:"legs_steel_column_quantity"`
	LegsSteelColumnLength          float64         `json:"legs_steel_column_length"`
	GablePostSteelColumnType       string          `json:"gable_post_steel_column_type"`
	GablePostSteelColumnQuantity   int             `json:"gable_post_steel_column_quantity"`
	GablePostLength                float64         `json:"gable_post_length"`
	WindBracingSidesType           int             `json:"wind_bracing_sides_type"`
	TotalEavesBeamQuantity         float64         `json:"total_eaves_beam_quantity"`
	TotalEavesBeamLength           float64         `json:"total_eaves_beam_length"`
	TotalRafterQuantity            float64         `json:"total_rafter_quantity"`
	TotalRafterRestraints          float64         `json:"total_rafter_restraints"`
	EavesBeamLength                float64         `json:"eaves_beam_length"`
	EavesBeamSteelColumnType       string          `json:"eaves_beam_steel_column_type"`
	PurlinsType                    string          `json:"purlin_type"`
	RoofCladdingQuantity           float64         `json:"roof_cladding_quantity"`
	RoofCladdingColour             string          `json:"roof_cladding_colour"`
	GutteringNeeded                string          `json:"guttering_needed" validate:"oneof=yes no"`
	GutteringMaterial              string          `json:"guttering_material"`
	GutteringQuantity              float64         `json:"guttering_quantity"`
	GutteringBrand                 string          `json:"guttering_brand"`
	FlooringNeeded                 string          `json:"flooring_needed" validate:"oneof=yes no"`
	InternalFlooringWidth          float64         `json:"internal_flooring_width"`
	InternalFlooringLength         float64         `json:"internal_flooring_length"`
	ExternalFlooringWidth          float64         `json:"external_flooring_width"`
	ExternalFlooringLength         float64         `json:"external_flooring_length"`
	GutteringBracketsQuantity      float64         `json:"guttering_brackets_quantity"`
	GutteringDownpipeMaterial      string          `json:"guttering_downpipe_material"`
	GutteringDownpipeQuantity      float64         `json:"guttering_downpipe_quantity"`
	CladdingMaterial               string          `json:"cladding_material"`
	CladdingDimensions             string          `json:"cladding_dimensions"`
	CladdingQuantity               float64         `json:"cladding_quantity"`
	WallsDimensions                string          `json:"walls_dimensions"`
	WallsQuantity                  float64         `json:"walls_quantity"`
	WallsMaterial                  string          `json:"walls_material"`
	DoorsDimensions                string          `json:"doors_dimensions"`
	DoorsQuantity                  float64         `json:"doors_quantity"`
	DoorsMaterial                  string          `json:"doors_material"`
	BasePlateDimensions            string          `json:"base_plate_dimensions"`
	BasePlateType                  string          `json:"base_plate_type"`
	BasePlateQuantity              float64         `json:"base_plate_quantity"`
	CleatPlateDimensions           string          `json:"cleat_plate_dimensions"`
	CleatPlateType                 string          `json:"cleat_plate_type"`
	CleatPlateQuantity             float64         `json:"cleat_plate_quantity"`
	EndPlateType                   string          `json:"end_plate_type"`
	EndPlateQuantity               float64         `json:"end_plate_quantity"`
	EavesBeamCleatPlatesQuantity   float64         `json:"eaves_beam_cleat_plates_quantity"`
	SideRailsQuantity              float64         `json:"side_rails_quantity"`
	SideRailsType                  string          `json:"side_rails_type"`
	SideRailsSpacing               float64         `json:"side_rails_spacing"`
	SideRailsLength                float64         `json:"side_rails_length"`
	SideRailsMaterial              string          `json:"side_rails_material"`
	CleaderRailType                string          `json:"cleader_rail_type"`
	CleaderRailQuantity            float64         `json:"cleader_rail_quantity"`
	RafterRestraintsType           string          `json:"rafter_restraints_type"`
	RafterRestraintsQuantity       float64         `json:"rafter_restraints_quantity"`
	ChannelQuantity                float64         `json:"channel_quantity"`
	HolddownBoltsQuantity          float64         `json:"holddown_bolts_quantity"`
	ConnectionBoltsQuantity        float64         `json:"connection_bolts_quantity"`
	MachineryRequired              float64         `json:"machinery_required"`
	JobLength                      float64         `json:"job_length"`
	MiscellaneousJobQuantity       float64         `json:"miscellaneous_job_quantity"`
	DeliveryCost                   float64         `json:"delivery_cost"`
	TransportForConcretePanelWalls float64         `json:"transport_for_concrete_panel_walls"`
	NettingQuantity                float64         `json:"netting_quantity"`
	CustomerNumber                 string          `json:"customer_number" gorm:"size:36;"`
	Customer                       models.Customer `gorm:"foreignKey:CustomerNumber;references:Number;constraint: OnUpdate:CASCADE, OnDelete:RESTRICT;" json:"customer_details"`
}

type QuotationNumber struct {
	gorm.Model
	Number string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
}
