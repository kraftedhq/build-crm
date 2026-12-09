package server

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/render"
	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type quotationHandler struct{ repo crm.QuotationRepository }

type quotationRequest struct {
	GenericRequest
	TenantID                 string                    `json:"tenant_id"`
	QuotationNumber          string                    `json:"quotation_number"`
	SalespersonID            string                    `json:"salesperson_id"`
	CustomerID               uuid.UUID                 `json:"customer_id"`
	Status                   crm.QuotationStatus       `json:"status"`
	CurrencyCode             string                    `json:"currency_code"`
	IssueDate                *time.Time                `json:"issue_date"`
	ValidUntil               *time.Time                `json:"valid_until"`
	Title                    *string                   `json:"title"`
	Reference                *string                   `json:"reference"`
	Subtotal                 float64                   `json:"subtotal"`
	DiscountTotal            float64                   `json:"discount_total"`
	TaxTotal                 float64                   `json:"tax_total"`
	GrandTotal               float64                   `json:"grand_total"`
	DiscountType             string                    `json:"discount_type"`
	DiscountValue            float64                   `json:"discount_value"`
	ShippingCharges          float64                   `json:"shipping_charges"`
	Adjustment               float64                   `json:"adjustment"`
	Notes                    *string                   `json:"notes"`
	TermsAndConditions       *string                   `json:"terms_and_conditions"`
	DeliveryPeriod           *string                   `json:"delivery_period"`
	PaymentTerms             *string                   `json:"payment_terms"`
	ConvertedInvoiceID       *string                   `json:"converted_invoice_id"`
	CreatedBy                string                    `json:"created_by"`
	SentAt                   *time.Time                `json:"sent_at"`
	ConvertedAt              *time.Time                `json:"converted_at"`
	FirstName                string                    `json:"first_name"`
	OtherName                string                    `json:"other_name"`
	EmailAddress             string                    `json:"email_address"`
	PhoneNumber              string                    `json:"phone_number"`
	AlternativeStreetAddress string                    `json:"alternative_street_address"`
	StreetAddress            string                    `json:"street_address"`
	City                     string                    `json:"city"`
	Province                 string                    `json:"province"`
	PostalCode               string                    `json:"postal_code"`
	CustomerDetails          *quotationCustomerRequest `json:"customer_details"`
	Lines                    []quotationLineRequest    `json:"lines"`
	Parties                  []quotationPartyRequest   `json:"parties"`
	BuildingType             string                    `json:"building_type"`
}

type quotationCustomerRequest struct {
	FirstName     string             `json:"first_name"`
	OtherName     string             `json:"other_name"`
	PhoneNumber   string             `json:"phone_number"`
	StreetAddress string             `json:"street_address"`
	Status        crm.CustomerStatus `json:"status"`
	PostalCode    string             `json:"postal_code"`
	EmailAddress  string             `json:"email_address"`
	City          string             `json:"city"`
	Province      string             `json:"province"`
}

type quotationLineRequest struct {
	LineNumber     int     `json:"line_number"`
	ProductID      *string `json:"product_id"`
	Description    string  `json:"description"`
	ItemCode       string  `json:"item_code"`
	UnitOfMeasure  string  `json:"unit_of_measure"`
	Quantity       float64 `json:"quantity"`
	UnitPrice      float64 `json:"unit_price"`
	DiscountType   string  `json:"discount_type"`
	DiscountValue  float64 `json:"discount_value"`
	DiscountAmount float64 `json:"discount_amount"`
	TaxRate        float64 `json:"tax_rate"`
	TaxAmount      float64 `json:"tax_amount"`
	LineSubtotal   float64 `json:"line_subtotal"`
	LineTotal      float64 `json:"line_total"`
	Kind           string  `json:"kind"`
}

type quotationPartyRequest struct {
	PartyID           string `json:"party_id"`
	Role              string `json:"role"`
	LegalNameSnapshot string `json:"legal_name_snapshot"`
	TaxIDSnapshot     string `json:"tax_id_snapshot"`
	EmailSnapshot     string `json:"email_snapshot"`
	PhoneSnapshot     string `json:"phone_snapshot"`
	AddressSnapshot   string `json:"address_snapshot"`
}

// @Description List quotations with pagination.
// @Tags Quotations
// @Produce json
// @Security ApiKeyAuth
// @Param tenant_id query string false "Tenant reference"
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} quotationListResponse "Quotations fetched"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch quotations"
// @Router /v1/quotations/ [get]
func (h *quotationHandler) listAll(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	p := crm.PaginatorFromRequest(r)

	status := crm.QuotationStatus(r.URL.Query().Get("status"))

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindQuotationOptions{
			TenantID:  r.URL.Query().Get("tenant_id"),
			Status:    status,
			Paginator: p,
		},
	)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not fetch quotations",
		), StatusFailed
	}

	return quotationListResponse{
		Quotations: items,
		Meta:       pagingMeta(p, total),
		APIStatus:  newAPIStatus(http.StatusOK, "quotations fetched"),
	}, StatusSuccess
}

// @Description List quotations for a customer with pagination.
// @Tags Quotations
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Customer reference"
// @Param page query int false "Page number"
// @Param per_page query int false "Items per page"
// @Success 200 {object} quotationListResponse "Customer quotations fetched"
// @Failure 400 {object} APIStatus "Invalid customer id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not fetch quotations"
// @Router /v1/quotations/customers/{reference} [get]
func (h *quotationHandler) listByCustomer(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	customerID, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid customer id"), StatusFailed
	}

	p := crm.PaginatorFromRequest(r)

	items, total, err := h.repo.ListAll(
		ctx,
		&crm.FindQuotationOptions{
			CustomerID: customerID,
			Paginator:  p,
		},
	)
	if err != nil {
		return newAPIStatus(http.StatusInternalServerError, "could not fetch quotations"), StatusFailed
	}

	return quotationListResponse{
		Quotations: items,
		Meta:       pagingMeta(p, total),
		APIStatus:  newAPIStatus(http.StatusOK, "quotations fetched"),
	}, StatusSuccess
}

// @Description Create a quotation.
// @Tags Quotations
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param quotation body quotationRequest true "Quotation details"
// @Success 201 {object} quotationResponse "Quotation created"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not create quotation"
// @Router /v1/quotations/ [post]
func (h *quotationHandler) create(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	req := new(quotationRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Quotation{
		TenantID:                 req.TenantID,
		QuotationNumber:          req.QuotationNumber,
		SalespersonID:            req.SalespersonID,
		CustomerID:               req.CustomerID,
		Status:                   req.Status,
		CurrencyCode:             req.CurrencyCode,
		IssueDate:                req.IssueDate,
		ValidUntil:               req.ValidUntil,
		Title:                    req.Title,
		Reference:                req.Reference,
		Subtotal:                 req.Subtotal,
		DiscountTotal:            req.DiscountTotal,
		TaxTotal:                 req.TaxTotal,
		GrandTotal:               req.GrandTotal,
		DiscountType:             req.DiscountType,
		DiscountValue:            req.DiscountValue,
		ShippingCharges:          req.ShippingCharges,
		Adjustment:               req.Adjustment,
		Notes:                    req.Notes,
		TermsAndConditions:       req.TermsAndConditions,
		DeliveryPeriod:           req.DeliveryPeriod,
		PaymentTerms:             req.PaymentTerms,
		ConvertedInvoiceID:       req.ConvertedInvoiceID,
		CreatedBy:                req.CreatedBy,
		SentAt:                   req.SentAt,
		ConvertedAt:              req.ConvertedAt,
		FirstName:                req.FirstName,
		OtherName:                req.OtherName,
		EmailAddress:             req.EmailAddress,
		PhoneNumber:              req.PhoneNumber,
		AlternativeStreetAddress: req.AlternativeStreetAddress,
		StreetAddress:            req.StreetAddress,
		City:                     req.City,
		Province:                 req.Province,
		PostalCode:               req.PostalCode,
		BuildingType:             req.BuildingType,
	}
	if req.CustomerDetails != nil {
		item.Customer = &crm.Customer{
			FirstName:     req.CustomerDetails.FirstName,
			OtherName:     req.CustomerDetails.OtherName,
			PhoneNumber:   req.CustomerDetails.PhoneNumber,
			StreetAddress: req.CustomerDetails.StreetAddress,
			Status:        req.CustomerDetails.Status,
			PostalCode:    req.CustomerDetails.PostalCode,
			EmailAddress:  req.CustomerDetails.EmailAddress,
			City:          req.CustomerDetails.City,
			Province:      req.CustomerDetails.Province,
		}
	}

	for _, line := range req.Lines {
		item.Lines = append(item.Lines, crm.QuotationLine{
			LineNumber:     line.LineNumber,
			ProductID:      line.ProductID,
			Description:    line.Description,
			ItemCode:       line.ItemCode,
			UnitOfMeasure:  line.UnitOfMeasure,
			Quantity:       line.Quantity,
			UnitPrice:      line.UnitPrice,
			DiscountType:   line.DiscountType,
			DiscountValue:  line.DiscountValue,
			DiscountAmount: line.DiscountAmount,
			TaxRate:        line.TaxRate,
			TaxAmount:      line.TaxAmount,
			LineSubtotal:   line.LineSubtotal,
			LineTotal:      line.LineTotal,
			Kind:           line.Kind,
		})
	}

	for _, party := range req.Parties {
		item.Parties = append(item.Parties, crm.QuotationParty{
			PartyID:           party.PartyID,
			Role:              party.Role,
			LegalNameSnapshot: party.LegalNameSnapshot,
			TaxIDSnapshot:     party.TaxIDSnapshot,
			EmailSnapshot:     party.EmailSnapshot,
			PhoneSnapshot:     party.PhoneSnapshot,
			AddressSnapshot:   party.AddressSnapshot,
		})
	}

	created, err := h.repo.Create(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create quotation",
		), StatusFailed
	}

	return quotationResponse{
		Quotation: created,
		APIStatus: newAPIStatus(http.StatusCreated, "quotation created"),
	}, StatusSuccess
}

// @Description Fetch a quotation by reference.
// @Tags Quotations
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Quotation reference"
// @Success 200 {object} quotationResponse "Quotation fetched"
// @Failure 400 {object} APIStatus "Invalid quotation id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 404 {object} APIStatus "Quotation not found"
// @Router /v1/quotations/{reference} [get]
func (h *quotationHandler) list(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid quotation id"), StatusFailed
	}

	item, err := h.repo.List(ctx, &crm.FindQuotationOptions{ID: id})
	if err != nil {
		return newAPIStatus(http.StatusNotFound, "quotation not found"), StatusFailed
	}

	return quotationResponse{
		Quotation: item,
		APIStatus: newAPIStatus(http.StatusOK, "quotation fetched"),
	}, StatusSuccess
}

// @Description Update a quotation.
// @Tags Quotations
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Quotation reference"
// @Param quotation body quotationRequest true "Updated quotation details"
// @Success 200 {object} quotationResponse "Quotation updated"
// @Failure 400 {object} APIStatus "Invalid request body or quotation id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update quotation"
// @Router /v1/quotations/{reference} [patch]
func (h *quotationHandler) update(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid quotation id"), StatusFailed
	}

	req := new(quotationRequest)
	if err := render.Bind(r, req); err != nil {
		logger.Error("invalid request body", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	item := &crm.Quotation{
		ID:                       id,
		TenantID:                 req.TenantID,
		QuotationNumber:          req.QuotationNumber,
		SalespersonID:            req.SalespersonID,
		CustomerID:               req.CustomerID,
		Status:                   req.Status,
		CurrencyCode:             req.CurrencyCode,
		IssueDate:                req.IssueDate,
		ValidUntil:               req.ValidUntil,
		Title:                    req.Title,
		Reference:                req.Reference,
		Subtotal:                 req.Subtotal,
		DiscountTotal:            req.DiscountTotal,
		TaxTotal:                 req.TaxTotal,
		GrandTotal:               req.GrandTotal,
		DiscountType:             req.DiscountType,
		DiscountValue:            req.DiscountValue,
		ShippingCharges:          req.ShippingCharges,
		Adjustment:               req.Adjustment,
		Notes:                    req.Notes,
		TermsAndConditions:       req.TermsAndConditions,
		DeliveryPeriod:           req.DeliveryPeriod,
		PaymentTerms:             req.PaymentTerms,
		ConvertedInvoiceID:       req.ConvertedInvoiceID,
		CreatedBy:                req.CreatedBy,
		SentAt:                   req.SentAt,
		ConvertedAt:              req.ConvertedAt,
		FirstName:                req.FirstName,
		OtherName:                req.OtherName,
		EmailAddress:             req.EmailAddress,
		PhoneNumber:              req.PhoneNumber,
		AlternativeStreetAddress: req.AlternativeStreetAddress,
		StreetAddress:            req.StreetAddress,
		City:                     req.City,
		Province:                 req.Province,
		PostalCode:               req.PostalCode,
		BuildingType:             req.BuildingType,
	}
	if req.CustomerDetails != nil {
		item.Customer = &crm.Customer{
			FirstName:     req.CustomerDetails.FirstName,
			OtherName:     req.CustomerDetails.OtherName,
			PhoneNumber:   req.CustomerDetails.PhoneNumber,
			StreetAddress: req.CustomerDetails.StreetAddress,
			Status:        req.CustomerDetails.Status,
			PostalCode:    req.CustomerDetails.PostalCode,
			EmailAddress:  req.CustomerDetails.EmailAddress,
			City:          req.CustomerDetails.City,
			Province:      req.CustomerDetails.Province,
		}
	}

	for _, line := range req.Lines {
		item.Lines = append(item.Lines, crm.QuotationLine{
			LineNumber:     line.LineNumber,
			ProductID:      line.ProductID,
			Description:    line.Description,
			ItemCode:       line.ItemCode,
			UnitOfMeasure:  line.UnitOfMeasure,
			Quantity:       line.Quantity,
			UnitPrice:      line.UnitPrice,
			DiscountType:   line.DiscountType,
			DiscountValue:  line.DiscountValue,
			DiscountAmount: line.DiscountAmount,
			TaxRate:        line.TaxRate,
			TaxAmount:      line.TaxAmount,
			LineSubtotal:   line.LineSubtotal,
			LineTotal:      line.LineTotal,
			Kind:           line.Kind,
		})
	}

	for _, party := range req.Parties {
		item.Parties = append(item.Parties, crm.QuotationParty{
			PartyID:           party.PartyID,
			Role:              party.Role,
			LegalNameSnapshot: party.LegalNameSnapshot,
			TaxIDSnapshot:     party.TaxIDSnapshot,
			EmailSnapshot:     party.EmailSnapshot,
			PhoneSnapshot:     party.PhoneSnapshot,
			AddressSnapshot:   party.AddressSnapshot,
		})
	}

	updated, err := h.repo.Update(ctx, item)
	if err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update quotation",
		), StatusFailed
	}

	return quotationResponse{
		Quotation: updated,
		APIStatus: newAPIStatus(http.StatusOK, "quotation updated"),
	}, StatusSuccess
}

// @Description Delete a quotation.
// @Tags Quotations
// @Produce json
// @Security ApiKeyAuth
// @Param reference path string true "Quotation reference"
// @Success 200 {object} deletedAPIResponse "Quotation deleted"
// @Failure 400 {object} APIStatus "Invalid quotation id"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not delete quotation"
// @Router /v1/quotations/{reference} [delete]
func (h *quotationHandler) delete(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	id, err := parseResourceID(r)
	if err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid quotation id"), StatusFailed
	}

	if err := h.repo.Delete(ctx, id); err != nil {
		return newAPIStatus(
			http.StatusInternalServerError,
			"could not delete quotation",
		), StatusFailed
	}

	return deletedAPIResponse{
		APIStatus: newAPIStatus(http.StatusOK, "quotation deleted"),
	}, StatusSuccess
}

func (r *quotationRequest) Validate() error {
	r.CurrencyCode = sanitizeText(r.CurrencyCode)
	r.CreatedBy = sanitizeText(r.CreatedBy)
	r.FirstName = sanitizeText(r.FirstName)
	r.OtherName = sanitizeText(r.OtherName)
	r.EmailAddress = normalizeEmail(r.EmailAddress)
	r.PhoneNumber = sanitizeText(r.PhoneNumber)
	r.AlternativeStreetAddress = sanitizeText(r.AlternativeStreetAddress)
	r.StreetAddress = sanitizeText(r.StreetAddress)
	r.City = sanitizeText(r.City)
	r.Province = sanitizeText(r.Province)
	r.PostalCode = sanitizeText(r.PostalCode)
	r.QuotationNumber = sanitizeText(r.QuotationNumber)
	r.SalespersonID = sanitizeText(r.SalespersonID)
	r.DiscountType = sanitizeText(r.DiscountType)
	r.BuildingType = sanitizeText(r.BuildingType)

	if r.Title != nil {
		*r.Title = sanitizeText(*r.Title)
	}

	if r.Reference != nil {
		*r.Reference = sanitizeText(*r.Reference)
	}

	if r.Notes != nil {
		*r.Notes = sanitizeText(*r.Notes)
	}

	if r.TermsAndConditions != nil {
		*r.TermsAndConditions = sanitizeText(*r.TermsAndConditions)
	}

	if r.DeliveryPeriod != nil {
		*r.DeliveryPeriod = sanitizeText(*r.DeliveryPeriod)
	}

	if r.PaymentTerms != nil {
		*r.PaymentTerms = sanitizeText(*r.PaymentTerms)
	}

	if r.ConvertedInvoiceID != nil {
		*r.ConvertedInvoiceID = sanitizeText(*r.ConvertedInvoiceID)
	}

	if !r.Status.IsValid() {
		return crm.ErrInvalidQuotationStatus
	}

	if err := validateRequired("currency code", r.CurrencyCode); err != nil {
		return err
	}

	if err := validateEmail("email address", r.EmailAddress); err != nil {
		return err
	}

	if r.ValidUntil != nil && r.IssueDate != nil && r.ValidUntil.Before(*r.IssueDate) {
		return errors.New("valid until date cannot be before issue date")
	}

	if r.Subtotal < 0 || r.DiscountTotal < 0 || r.TaxTotal < 0 || r.GrandTotal < 0 {
		return errors.New("quotation totals cannot be negative")
	}

	if r.DiscountType != "" && r.DiscountType != "PERCENT" && r.DiscountType != "AMOUNT" {
		return errors.New("invalid quotation discount type")
	}

	if r.DiscountValue < 0 || r.ShippingCharges < 0 {
		return errors.New("quotation discount and shipping charges cannot be negative")
	}

	if r.CustomerDetails != nil {
		c := r.CustomerDetails
		c.FirstName = sanitizeText(c.FirstName)
		c.OtherName = sanitizeText(c.OtherName)
		c.PhoneNumber = sanitizeText(c.PhoneNumber)
		c.StreetAddress = sanitizeText(c.StreetAddress)
		c.PostalCode = sanitizeText(c.PostalCode)
		c.EmailAddress = normalizeEmail(c.EmailAddress)
		c.City = sanitizeText(c.City)

		c.Province = sanitizeText(c.Province)
		if err := validateRequired("customer first name", c.FirstName); err != nil {
			return err
		}

		if !c.Status.IsValid() {
			return crm.ErrInvalidCustomerStatus
		}

		if err := validateEmail("customer email address", c.EmailAddress); err != nil {
			return err
		}
	}

	for i := range r.Lines {
		line := &r.Lines[i]
		line.Description = sanitizeText(line.Description)
		line.ItemCode = sanitizeText(line.ItemCode)
		line.UnitOfMeasure = sanitizeText(line.UnitOfMeasure)

		line.DiscountType = sanitizeText(line.DiscountType)
		if line.Quantity <= 0 {
			return errors.New("quotation line quantity must be greater than zero")
		}

		if line.UnitPrice < 0 || line.DiscountAmount < 0 || line.TaxAmount < 0 || line.LineSubtotal < 0 ||
			line.LineTotal < 0 {
			return errors.New("quotation line amounts cannot be negative")
		}
	}

	for i := range r.Parties {
		party := &r.Parties[i]
		party.PartyID = sanitizeText(party.PartyID)
		party.Role = sanitizeText(party.Role)
		party.LegalNameSnapshot = sanitizeText(party.LegalNameSnapshot)
		party.TaxIDSnapshot = sanitizeText(party.TaxIDSnapshot)
		party.EmailSnapshot = sanitizeText(party.EmailSnapshot)
		party.PhoneSnapshot = sanitizeText(party.PhoneSnapshot)
		party.AddressSnapshot = sanitizeText(party.AddressSnapshot)
	}

	return nil
}
