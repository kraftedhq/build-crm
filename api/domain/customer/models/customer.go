package models

import (
	"gorm.io/gorm"
)

type Customer struct {
	gorm.Model
	Number                   string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	FirstName                string `gorm:"type:varchar(50)" json:"first_name"`
	OtherName                string `gorm:"type:varchar(50)" json:"other_name"`
	PhoneNumber              string `gorm:"type:varchar(20)" json:"phone_number"`
	StreetAddress            string `gorm:"type:varchar(255)" json:"street_address"`
	Status                   string `gorm:"default:ACTIVE" json:"status"`
	AlternativeStreetAddress string `gorm:"type:varchar(255)" json:"alternative_street_address"`
	PostalCode               string `gorm:"type:varchar(255)" json:"postal_code"`
	EmailAddress             string `gorm:"type:varchar(100)" json:"email_address"`
	City                     string `gorm:"type:varchar(100)" json:"city"`
	Province                 string `gorm:"type:varchar(100)" json:"province"`
	GeneratedCustomerNumber  string `json:"generated_customer_number"`
}

type CustomerNumber struct {
	gorm.Model
	Number string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
}
