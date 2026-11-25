package responses

type CustomerResponse struct {
	Number                    string `json:"number"`
	FirstName                 string `json:"first_name"`
	OtherName                 string `json:"other_name"`
	Name                      string `json:"name"`
	PhoneNumber               string `json:"phone_number"`
	DistrictCouncil           string `json:"district_council"`
	PlanningApplicationNumber string `json:"planning_application_number"`
	StreetAddress             string `json:"street_address"`
	Status                    string `json:"status"`
	AlternativeStreetAddress  string `json:"alternative_street_address"`
	PostalCode                string `json:"postal_code"`
	EmailAddress              string `json:"email_address"`
	City                      string `json:"city"`
	Province                  string `json:"province"`
	GeneratedCustomerNumber   string `json:"generated_customer_number"`
}
