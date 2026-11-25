package requests

import (
	"errors"
	"html"
	"strings"
)

type MaterialTypeRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

func (m *MaterialTypeRequest) Validate() error {
	if m.Name == " " {
		return errors.New("name is required")
	}

	return nil
}

func (m *MaterialTypeRequest) Prepare() {
	m.Name = html.EscapeString(strings.TrimSpace(m.Name))
	m.Description = html.EscapeString(strings.TrimSpace(m.Description))
}
