package crm

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
)

// ENUM(DRAFT, SENT, REVISED, EXPIRED, CANCELLED, CONVERTED)
type QuotationStatus string

type Quotation struct {
	ID                       uuid.UUID        `json:"id"                         bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID                 string           `json:"tenant_id"                  bun:"tenant_id,notnull,type:varchar(36)"`
	CustomerID               uuid.UUID        `json:"customer_id"                bun:"customer_id,type:uuid"`
	QuotationNumber          string           `json:"quotation_number"           bun:"quotation_number,notnull,type:varchar(50),unique"`
	SalespersonID            string           `json:"salesperson_id"             bun:"salesperson_id,type:varchar(36)"`
	Status                   QuotationStatus  `json:"status"                     bun:"status,notnull,type:varchar(20),default:'DRAFT'"`
	CurrencyCode             string           `json:"currency_code"              bun:"currency_code,notnull,type:char(3),default:'USD'"`
	IssueDate                *time.Time       `json:"issue_date"                 bun:"issue_date,type:date"`
	ValidUntil               *time.Time       `json:"valid_until"                bun:"valid_until,type:date"`
	Title                    *string          `json:"title"                      bun:"title,type:varchar(255)"`
	Reference                *string          `json:"reference"                  bun:"reference,type:varchar(255)"`
	Subtotal                 float64          `json:"subtotal"                   bun:"subtotal,type:numeric(18,2),notnull,default:0"`
	DiscountTotal            float64          `json:"discount_total"             bun:"discount_total,type:numeric(18,2),notnull,default:0"`
	TaxTotal                 float64          `json:"tax_total"                  bun:"tax_total,type:numeric(18,2),notnull,default:0"`
	GrandTotal               float64          `json:"grand_total"                bun:"grand_total,type:numeric(18,2),notnull,default:0"`
	DiscountType             string           `json:"discount_type"              bun:"discount_type,type:varchar(20),notnull,default:'PERCENT'"`
	DiscountValue            float64          `json:"discount_value"             bun:"discount_value,type:numeric(18,4),notnull,default:0"`
	ShippingCharges          float64          `json:"shipping_charges"           bun:"shipping_charges,type:numeric(18,2),notnull,default:0"`
	Adjustment               float64          `json:"adjustment"                 bun:"adjustment,type:numeric(18,2),notnull,default:0"`
	Notes                    *string          `json:"notes"                      bun:"notes,type:text"`
	TermsAndConditions       *string          `json:"terms_and_conditions"       bun:"terms_and_conditions,type:text"`
	DeliveryPeriod           *string          `json:"delivery_period"            bun:"delivery_period,type:varchar(255)"`
	PaymentTerms             *string          `json:"payment_terms"              bun:"payment_terms,type:text"`
	ConvertedInvoiceID       *string          `json:"converted_invoice_id"       bun:"converted_invoice_id,type:varchar(36)"`
	CreatedBy                string           `json:"created_by"                 bun:"created_by,notnull,type:varchar(36)"`
	SentAt                   *time.Time       `json:"sent_at"                    bun:"sent_at"`
	ConvertedAt              *time.Time       `json:"converted_at"               bun:"converted_at"`
	FirstName                string           `json:"first_name"                 bun:"first_name"`
	OtherName                string           `json:"other_name"                 bun:"other_name"`
	EmailAddress             string           `json:"email_address"              bun:"email_address"`
	PhoneNumber              string           `json:"phone_number"               bun:"phone_number"`
	AlternativeStreetAddress string           `json:"alternative_street_address" bun:"alternative_street_address"`
	StreetAddress            string           `json:"street_address"             bun:"street_address"`
	City                     string           `json:"city"                       bun:"city"`
	Province                 string           `json:"province"                   bun:"province"`
	PostalCode               string           `json:"postal_code"                bun:"postal_code"`
	BuildingType             string           `json:"building_type"              bun:"building_type,type:varchar(255)"`
	Customer                 *Customer        `json:"customer_details"           bun:"rel:belongs-to,join:customer_id=id"`
	Lines                    []QuotationLine  `json:"lines"                      bun:"rel:has-many,join:id=quotation_id"`
	Parties                  []QuotationParty `json:"parties"                    bun:"rel:has-many,join:id=quotation_id"`
	CreatedAt                time.Time        `json:"created_at"                 bun:"default:current_timestamp,notnull"`
	UpdatedAt                time.Time        `json:"updated_at"                 bun:"default:current_timestamp,notnull"`
	DeletedAt                *time.Time       `json:"-"                          bun:",soft_delete,nullzero"`
	bun.BaseModel            `json:"-" bun:"table:quotations"`
}

type QuotationLine struct {
	ID             uuid.UUID  `json:"id"              bun:"type:uuid,default:uuid_generate_v4(),pk"`
	QuotationID    uuid.UUID  `json:"quotation_id"    bun:"quotation_id,notnull,type:uuid"`
	LineNumber     int        `json:"line_number"     bun:"line_number,notnull"`
	ProductID      *string    `json:"product_id"      bun:"product_id,type:varchar(36)"`
	Description    string     `json:"description"     bun:"description,notnull,type:text"`
	ItemCode       string     `json:"item_code"       bun:"item_code,type:varchar(100)"`
	UnitOfMeasure  string     `json:"unit_of_measure" bun:"unit_of_measure,type:varchar(50)"`
	Quantity       float64    `json:"quantity"        bun:"quantity,type:numeric(18,4),notnull,default:0"`
	UnitPrice      float64    `json:"unit_price"      bun:"unit_price,type:numeric(18,2),notnull,default:0"`
	DiscountType   string     `json:"discount_type"   bun:"discount_type,notnull,type:varchar(20),default:'NONE'"`
	DiscountValue  float64    `json:"discount_value"  bun:"discount_value,type:numeric(18,4),notnull,default:0"`
	DiscountAmount float64    `json:"discount_amount" bun:"discount_amount,type:numeric(18,2),notnull,default:0"`
	TaxRate        float64    `json:"tax_rate"        bun:"tax_rate,type:numeric(18,4),notnull,default:0"`
	TaxAmount      float64    `json:"tax_amount"      bun:"tax_amount,type:numeric(18,2),notnull,default:0"`
	LineSubtotal   float64    `json:"line_subtotal"   bun:"line_subtotal,type:numeric(18,2),notnull,default:0"`
	LineTotal      float64    `json:"line_total"      bun:"line_total,type:numeric(18,2),notnull,default:0"`
	Kind           string     `json:"kind"            bun:"kind,notnull,type:varchar(20),default:'item'"`
	CreatedAt      time.Time  `json:"created_at"      bun:"default:current_timestamp,notnull"`
	UpdatedAt      time.Time  `json:"updated_at"      bun:"default:current_timestamp,notnull"`
	DeletedAt      *time.Time `json:"-"               bun:",soft_delete,nullzero"`
	bun.BaseModel  `json:"-" bun:"table:quotation_lines"`
}

type QuotationParty struct {
	ID                uuid.UUID  `json:"id"                  bun:"type:uuid,default:uuid_generate_v4(),pk"`
	QuotationID       uuid.UUID  `json:"quotation_id"        bun:"quotation_id,notnull,type:uuid"`
	PartyID           string     `json:"party_id"            bun:"party_id,notnull,type:varchar(36)"`
	Role              string     `json:"role"                bun:"role,notnull,type:varchar(20)"`
	LegalNameSnapshot string     `json:"legal_name_snapshot" bun:"legal_name_snapshot,type:varchar(255)"`
	TaxIDSnapshot     string     `json:"tax_id_snapshot"     bun:"tax_id_snapshot,type:varchar(100)"`
	EmailSnapshot     string     `json:"email_snapshot"      bun:"email_snapshot,type:varchar(255)"`
	PhoneSnapshot     string     `json:"phone_snapshot"      bun:"phone_snapshot,type:varchar(50)"`
	AddressSnapshot   string     `json:"address_snapshot"    bun:"address_snapshot,type:text"`
	CreatedAt         time.Time  `json:"created_at"          bun:"default:current_timestamp,notnull"`
	UpdatedAt         time.Time  `json:"updated_at"          bun:"default:current_timestamp,notnull"`
	DeletedAt         *time.Time `json:"-"                   bun:",soft_delete,nullzero"`
	bun.BaseModel     `json:"-" bun:"table:quotation_parties"`
}

type QuotationSequence struct {
	ID            uuid.UUID  `json:"id"           bun:"type:uuid,default:uuid_generate_v4(),pk"`
	TenantID      string     `json:"tenant_id"    bun:"tenant_id,notnull,type:varchar(36),unique:idx_quotation_sequence"`
	Prefix        string     `json:"prefix"       bun:"prefix,notnull,type:varchar(20),unique:idx_quotation_sequence"`
	Year          int        `json:"year"         bun:"year,notnull,unique:idx_quotation_sequence"`
	LastNumber    int64      `json:"last_number"  bun:"last_number,notnull,default:0"`
	StartNumber   int64      `json:"start_number" bun:"start_number,notnull,default:1"`
	Padding       int        `json:"padding"      bun:"padding,notnull,default:6"`
	IncludeYear   bool       `json:"include_year" bun:"include_year,notnull,default:false"`
	ResetPeriod   string     `json:"reset_period" bun:"reset_period,notnull,type:varchar(20),default:'YEARLY'"`
	CreatedAt     time.Time  `json:"created_at"   bun:"default:current_timestamp,notnull"`
	UpdatedAt     time.Time  `json:"updated_at"   bun:"default:current_timestamp,notnull"`
	DeletedAt     *time.Time `json:"-"            bun:",soft_delete,nullzero"`
	bun.BaseModel `json:"-" bun:"table:quotation_sequences"`
}

type FindQuotationOptions struct {
	ID         uuid.UUID       `json:"id"`
	TenantID   string          `json:"tenant_id"`
	CustomerID uuid.UUID       `json:"customer_id"`
	Status     QuotationStatus `json:"status"`
	Paginator  Paginator
}

type QuotationRepository interface {
	Create(context.Context, *Quotation) (*Quotation, error)
	List(context.Context, *FindQuotationOptions) (*Quotation, error)
	ListAll(context.Context, *FindQuotationOptions) ([]*Quotation, int64, error)
	Update(context.Context, *Quotation) (*Quotation, error)
	Delete(context.Context, uuid.UUID) error
}

type QuotationLineRepository interface {
	Create(context.Context, *QuotationLine) (*QuotationLine, error)
	List(context.Context, uuid.UUID) (*QuotationLine, error)
	ListAll(context.Context, uuid.UUID) ([]*QuotationLine, int64, error)
	Update(context.Context, *QuotationLine) (*QuotationLine, error)
	Delete(context.Context, uuid.UUID) error
}

type QuotationPartyRepository interface {
	Create(context.Context, *QuotationParty) (*QuotationParty, error)
	ListAll(context.Context, uuid.UUID) ([]*QuotationParty, int64, error)
	Delete(context.Context, uuid.UUID) error
}

type QuotationSequenceRepository interface {
	Create(context.Context, *QuotationSequence) (*QuotationSequence, error)
	List(context.Context, string, string, int) (*QuotationSequence, error)
	Update(context.Context, *QuotationSequence) (*QuotationSequence, error)
}

const (
	ErrQuotationNotFound = CRMError("quotation not found")
	ErrQuotationExists   = CRMError("quotation already exists")
)
