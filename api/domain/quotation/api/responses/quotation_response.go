package responses

type QuotationResponse struct {
	Number                   string `json:"number"`
	CreatedAt                string `json:"created_at"`
	UpdatedAt                string `json:"updated_at"`
	GeneratedQuotationNumber string `json:"generated_quotation_number"`
	Customer                 string `json:"customer"`
	Status                   string `json:"status"`
	Email                    string `json:"email_address"`
	PhoneNumber              string `json:"phone_number"`
	AlternativeStreetAddress string `json:"alternative_street_address"`
	StreetAddress            string `json:"street_address" `
	PostalCode               string `json:"postal_code"`
	City                     string `json:"city"`
	Province                 string `json:"province"`
	BuildingType             string `json:"building_type"`
}
