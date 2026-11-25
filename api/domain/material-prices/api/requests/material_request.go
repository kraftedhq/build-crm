package requests

import (
	"errors"
	"html"
	"strings"
)

type MaterialRequest struct {
	Name     string  `json:"name"`
	UnitCost float64 `json:"unit_cost"`
}

func (m *MaterialRequest) Validate() error {
	if m.Name == "" {
		return errors.New("name is required")
	}
	if m.UnitCost < 0 {
		return errors.New("unit cost must be greater than 0")
	}
	return nil
}

func (m *MaterialRequest) Prepare() {
	m.Name = html.EscapeString(strings.TrimSpace(m.Name))
}
