package requests

import (
	"errors"
	"html"
	"strings"

	"github.com/badoux/checkmail"
)

type UpdateInput struct {
	FirstName string `json:"first_name"`
	OtherName string `json:"other_name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Status    string `json:"status"`
	Role      string `json:"role"`
}

func (s *UpdateInput) Prepare() {
	s.FirstName = html.EscapeString(strings.TrimSpace(s.FirstName))
	s.OtherName = html.EscapeString(strings.TrimSpace(s.OtherName))
	s.Email = html.EscapeString(strings.TrimSpace(s.Email))
	s.Phone = html.EscapeString(strings.TrimSpace(s.Phone))
	s.Status = html.EscapeString(strings.TrimSpace(s.Status))
	s.Role = html.EscapeString(strings.TrimSpace(s.Role))
}

func (s *UpdateInput) Validate() error {
	if s.Role != "STAFF" && s.Role != "ADMIN" {
		return errors.New("role is invalid")
	}

	if s.Status != "ACTIVE" && s.Status != "INACTIVE" && s.Status != "DEACTIVATED" {
		return errors.New("status is invalid")
	}

	if err := checkmail.ValidateFormat(s.Email); err != nil {
		return errors.New("email is invalid")
	}

	return nil
}
