package models

import (
	"time"

	"gorm.io/gorm"
	"krafted.africa/crm/domain/customer/models"
)

const (
	QuotationStatusDraft     = "DRAFT"
	QuotationStatusSent      = "SENT"
	QuotationStatusRevised   = "REVISED"
	QuotationStatusExpired   = "EXPIRED"
	QuotationStatusCancelled = "CANCELLED"
	QuotationStatusConverted = "CONVERTED"
)

var ValidQuotationStatuses = []string{
	QuotationStatusDraft,
	QuotationStatusSent,
	QuotationStatusRevised,
	QuotationStatusExpired,
	QuotationStatusCancelled,
	QuotationStatusConverted,
}

type Quotation struct {
	gorm.Model
	Number                   string           `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	TenantID                 string           `gorm:"type:varchar(36);not null;index" json:"tenant_id"`
	QuotationNumber          string           `gorm:"type:varchar(100);uniqueIndex" json:"quotation_number"`
	CustomerID               string           `gorm:"type:varchar(36);index" json:"customer_id"`
	Status                   string           `gorm:"type:varchar(20);not null;default:DRAFT;check:status IN ('DRAFT','SENT','REVISED','EXPIRED','CANCELLED','CONVERTED')" json:"status"`
	CurrencyCode             string           `gorm:"type:char(3);not null;default:'USD'" json:"currency_code"`
	IssueDate                *time.Time       `gorm:"type:date" json:"issue_date"`
	ValidUntil               *time.Time       `gorm:"type:date" json:"valid_until"`
	Title                    *string          `gorm:"type:varchar(255)" json:"title"`
	Reference                *string          `gorm:"type:varchar(255)" json:"reference"`
	Subtotal                 float64          `gorm:"type:decimal(18,2);not null;default:0" json:"subtotal"`
	DiscountTotal            float64          `gorm:"type:decimal(18,2);not null;default:0" json:"discount_total"`
	TaxTotal                 float64          `gorm:"type:decimal(18,2);not null;default:0" json:"tax_total"`
	GrandTotal               float64          `gorm:"type:decimal(18,2);not null;default:0" json:"grand_total"`
	Notes                    *string          `gorm:"type:text" json:"notes"`
	TermsAndConditions       *string          `gorm:"type:text" json:"terms_and_conditions"`
	DeliveryPeriod           *string          `gorm:"type:varchar(255)" json:"delivery_period"`
	PaymentTerms             *string          `gorm:"type:text" json:"payment_terms"`
	ConvertedInvoiceID       *string          `gorm:"type:varchar(36);index" json:"converted_invoice_id"`
	CreatedBy                string           `gorm:"type:varchar(36);not null;index" json:"created_by"`
	SentAt                   *time.Time       `json:"sent_at"`
	ConvertedAt              *time.Time       `json:"converted_at"`
	FirstName                string           `json:"first_name"`
	OtherName                string           `json:"other_name"`
	EmailAddress             string           `json:"email_address"`
	PhoneNumber              string           `json:"phone_number"`
	AlternativeStreetAddress string           `json:"alternative_street_address"`
	StreetAddress            string           `json:"street_address"`
	City                     string           `json:"city"`
	Province                 string           `json:"province"`
	PostalCode               string           `json:"postal_code"`
	BuildingType             string           `json:"building_type" validate:"required"`
	GeneratedQuotationNumber string           `json:"generated_quotation_number"`
	CustomerNumber           string           `json:"customer_number" gorm:"size:36;"`
	Customer                 models.Customer  `gorm:"foreignKey:CustomerNumber;references:Number;constraint: OnUpdate:CASCADE, OnDelete:RESTRICT;" json:"customer_details"`
	Lines                    []QuotationLine  `gorm:"foreignKey:QuotationNumber;references:QuotationNumber" json:"lines"`
	Parties                  []QuotationParty `gorm:"foreignKey:QuotationNumber;references:QuotationNumber" json:"parties"`
}

type QuotationLine struct {
	gorm.Model
	QuotationNumber string  `gorm:"type:varchar(100);not null;index" json:"quotation_number"`
	QuotationID     uint    `gorm:"not null;index" json:"quotation_id"`
	LineNumber      int     `gorm:"not null" json:"line_number"`
	ProductID       *string `gorm:"type:varchar(36);index" json:"product_id"`
	Description     string  `gorm:"type:text;not null" json:"description"`
	ItemCode        string  `gorm:"type:varchar(100)" json:"item_code"`
	UnitOfMeasure   string  `gorm:"type:varchar(50)" json:"unit_of_measure"`
	Quantity        float64 `gorm:"type:decimal(18,4);not null;default:0" json:"quantity"`
	UnitPrice       float64 `gorm:"type:decimal(18,2);not null;default:0" json:"unit_price"`
	DiscountType    string  `gorm:"type:varchar(20);not null;default:'NONE'" json:"discount_type"`
	DiscountValue   float64 `gorm:"type:decimal(18,4);not null;default:0" json:"discount_value"`
	DiscountAmount  float64 `gorm:"type:decimal(18,2);not null;default:0" json:"discount_amount"`
	TaxRate         float64 `gorm:"type:decimal(18,4);not null;default:0" json:"tax_rate"`
	TaxAmount       float64 `gorm:"type:decimal(18,2);not null;default:0" json:"tax_amount"`
	LineSubtotal    float64 `gorm:"type:decimal(18,2);not null;default:0" json:"line_subtotal"`
	LineTotal       float64 `gorm:"type:decimal(18,2);not null;default:0" json:"line_total"`
}

type QuotationParty struct {
	gorm.Model
	QuotationNumber   string `gorm:"type:varchar(100);not null;index" json:"quotation_number"`
	QuotationID       uint   `gorm:"not null;index" json:"quotation_id"`
	PartyID           string `gorm:"type:varchar(36);not null;index" json:"party_id"`
	Role              string `gorm:"type:varchar(20);not null;check:role IN ('SELLER','CUSTOMER')" json:"role"`
	LegalNameSnapshot string `gorm:"type:varchar(255)" json:"legal_name_snapshot"`
	TaxIDSnapshot     string `gorm:"type:varchar(100)" json:"tax_id_snapshot"`
	EmailSnapshot     string `gorm:"type:varchar(255)" json:"email_snapshot"`
	PhoneSnapshot     string `gorm:"type:varchar(50)" json:"phone_snapshot"`
	AddressSnapshot   string `gorm:"type:text" json:"address_snapshot"`
}

type QuotationSequence struct {
	gorm.Model
	TenantID   string `gorm:"type:varchar(36);not null;uniqueIndex:idx_quotation_sequence" json:"tenant_id"`
	Prefix     string `gorm:"type:varchar(20);not null;uniqueIndex:idx_quotation_sequence" json:"prefix"`
	Year       int    `gorm:"not null;uniqueIndex:idx_quotation_sequence" json:"year"`
	LastNumber int64  `gorm:"not null;default:0" json:"last_number"`
}

type QuotationNumber struct {
	gorm.Model
	Number string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
}
