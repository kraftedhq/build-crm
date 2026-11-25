package requests

import (
	"errors"
	"html"
	"strings"
)

type InviteUserRequest struct {
	FirstName string `json:"first_name"`
	OtherName string `json:"other_name"`
	Role      string `json:"role"`
	Telephone string `json:"telephone"`
	Email     string `json:"email"`
	Status    string `json:"status"`
}

func (i *InviteUserRequest) Validate() error {
	if i.FirstName == "" {
		return errors.New("first name is required")
	}
	if i.OtherName == "" {
		return errors.New("other name is required")
	}
	if i.Email == "" {
		return errors.New("email is required")
	}
	if i.Role != "ADMIN" && i.Role != "STAFF" {
		return errors.New("invalid role")
	}

	return nil
}

func (i *InviteUserRequest) Prepare() {
	i.Email = html.EscapeString(strings.TrimSpace(strings.ToLower(i.Email)))
	i.FirstName = html.EscapeString(strings.TrimSpace(i.FirstName))
	i.OtherName = html.EscapeString(strings.TrimSpace(i.OtherName))
	i.Telephone = html.EscapeString(strings.TrimSpace(i.Telephone))
	i.Role = html.EscapeString(strings.TrimSpace(i.Role))
}
