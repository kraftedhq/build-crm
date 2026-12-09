package server

import (
	"errors"
	"strings"

	"github.com/badoux/checkmail"
	"github.com/microcosm-cc/bluemonday"
)

var (
	strictHTMLPolicy = bluemonday.StrictPolicy()
	richHTMLPolicy   = bluemonday.UGCPolicy()
)

func sanitizeText(value string) string {
	return strings.TrimSpace(strictHTMLPolicy.Sanitize(value))
}

func sanitizeRichText(value string) string {
	return strings.TrimSpace(richHTMLPolicy.Sanitize(value))
}

func validateRequired(fieldName, value string) error {
	if sanitizeText(value) == "" {
		return errors.New(fieldName + " is required")
	}

	return nil
}

func normalizeEmail(value string) string {
	return strings.ToLower(sanitizeText(value))
}

func validateEmail(fieldName, value string) error {
	value = normalizeEmail(value)
	if value == "" {
		return nil
	}

	if err := checkmail.ValidateFormat(value); err != nil {
		return errors.New(fieldName + " is invalid")
	}

	return nil
}
