package requests

import (
	"html"
	"strings"
)

type CustomerRequest struct {
	FirstName                 string `json:"first_name"`
	OtherName                 string `json:"other_name"`
	PhoneNumber               string `json:"phone_number"`
	DistrictCouncil           string `json:"district_council"`
	PlanningApplicationNumber string `json:"planning_application_number"`
	StreetAddress             string `json:"street_address"`
	AlternativeStreetAddress  string `json:"alternative_street_address"`
	PostalCode                string `json:"postal_code"`
	EmailAddress              string `json:"email_address"`
	City                      string `json:"city"`
	Province                  string `json:"province"`
	Status                    string `json:"status"`
}

func (c *CustomerRequest) Prepare() {
	c.FirstName = html.EscapeString(strings.TrimSpace(c.FirstName))
	c.OtherName = html.EscapeString(strings.TrimSpace(c.OtherName))
	c.PhoneNumber = html.EscapeString(strings.TrimSpace(c.PhoneNumber))
	c.DistrictCouncil = html.EscapeString(strings.TrimSpace(c.DistrictCouncil))
	c.PlanningApplicationNumber = html.EscapeString(strings.TrimSpace(c.PlanningApplicationNumber))
	c.StreetAddress = html.EscapeString(strings.TrimSpace(c.StreetAddress))
	c.AlternativeStreetAddress = html.EscapeString(strings.TrimSpace(c.AlternativeStreetAddress))
	c.PostalCode = html.EscapeString(strings.TrimSpace(c.PostalCode))
	c.EmailAddress = html.EscapeString(strings.TrimSpace(c.EmailAddress))
	c.City = html.EscapeString(strings.TrimSpace(c.City))
	c.Province = html.EscapeString(strings.TrimSpace(c.Province))

}
