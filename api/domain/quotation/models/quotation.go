package models

import (
	"gorm.io/gorm"
	"krafted.africa/crm/domain/customer/models"
)

type Quotation struct {
	gorm.Model
	Number                   string          `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	FirstName                string          `json:"first_name" `
	OtherName                string          `json:"other_name" `
	EmailAddress             string          `json:"email_address"`
	Status                   string          `gorm:"default:DRAFT" json:"status"`
	PhoneNumber              string          `json:"phone_number"`
	AlternativeStreetAddress string          `json:"alternative_street_address"`
	StreetAddress            string          `json:"street_address" `
	City                     string          `json:"city"`
	Province                 string          `json:"province"`
	PostalCode               string          `json:"postal_code"`
	BuildingType             string          `json:"building_type" validate:"required"`
	GeneratedQuotationNumber string          `json:"generated_quotation_number"`
	CustomerNumber           string          `json:"customer_number" gorm:"size:36;"`
	Customer                 models.Customer `gorm:"foreignKey:CustomerNumber;references:Number;constraint: OnUpdate:CASCADE, OnDelete:RESTRICT;" json:"customer_details"`
}

type QuotationNumber struct {
	gorm.Model
	Number string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
}
