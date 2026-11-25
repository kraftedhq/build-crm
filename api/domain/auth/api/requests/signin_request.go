package requests

import (
	"fmt"
	"html"
	"strings"
)

type SignInRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type ErrEmailRequired struct {
	Field string
}

func (e *ErrEmailRequired) Error() string {
	return fmt.Sprintf("%s is required", e.Field)
}

func (input *SignInRequest) Validate() error {
	if input.Email == "" {
		return &ErrEmailRequired{Field: "Email"}
	}

	if input.Password == "" {
		return &ErrEmailRequired{Field: "Password"}
	}

	return nil
}

func (input *SignInRequest) Prepare() {
	input.Email = html.EscapeString(strings.TrimSpace(strings.ToLower(input.Email)))
}
