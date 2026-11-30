package requests

import (
	"errors"
	"html"
	"strings"
)

type QuotationRequest struct {
	FirstName           string  `json:"first_name" `
	OtherName           string  `json:"other_name" `
	EmailAddress        string  `json:"email_address"`
	Status              string  `json:"status"`
	PhoneNumber         string  `json:"phone_number"`
	StreetAddress       string  `json:"street_address" `
	City                string  `json:"city"`
	Province            string  `json:"province"`
	QuotationTotal      float64 `json:"quotation_total"`
	PostalCode          string  `json:"postal_code"`
	BuildingType        string  `json:"building_type" validate:"required"`
	BuildingHeight      float64 `json:"building_height"`
	BuildingHeightUnits string  `json:"building_height_units"`
}

func (q *QuotationRequest) Validate() error {
	switch q.Status {
	case "DRAFT", "SENT", "REVISED", "EXPIRED", "CANCELLED", "CONVERTED":
		return nil
	default:
		return errors.New("invalid status")
	}
}

func (q *QuotationRequest) Prepare() {
	q.FirstName = html.EscapeString(strings.TrimSpace(q.FirstName))
	q.OtherName = html.EscapeString(strings.TrimSpace(q.OtherName))
}
