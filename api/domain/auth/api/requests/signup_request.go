package requests

import (
	"errors"
	"html"
	"strings"

	"github.com/badoux/checkmail"
)

type SignUpInput struct {
	FirstName string `json:"first_name"`
	OtherName string `json:"other_name"`
	Photo     string `json:"photo"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Status    string `json:"status"`
	Role      string `json:"role"`
}

func (s *SignUpInput) Prepare() {
	s.FirstName = html.EscapeString(strings.TrimSpace(s.FirstName))
	s.OtherName = html.EscapeString(strings.TrimSpace(s.OtherName))
	s.Email = html.EscapeString(strings.ToLower(strings.TrimSpace(s.Email)))
	s.Phone = html.EscapeString(strings.TrimSpace(s.Phone))
	s.Photo = html.EscapeString(strings.TrimSpace(s.Photo))
	s.Role = html.EscapeString(strings.TrimSpace(s.Role))
}

func (s *SignUpInput) Validate() error {
	if s.FirstName == "" {
		return errors.New("name is required")
	}
	if s.Phone == "" {
		return errors.New("phone number is required")
	}
	if s.Email == "" {
		return errors.New("email is required")
	}
	if err := checkmail.ValidateFormat(s.Email); err != nil {
		return errors.New("email is invalid")
	}

	return nil
}
