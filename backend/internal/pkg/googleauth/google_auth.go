package googleauth

import (
	"context"

	"github.com/kraftedhq/build-crm/crm"
	"golang.org/x/oauth2"
)

type User struct {
	FullName string    `json:"full_name"`
	Email    crm.Email `json:"email"`
}

type ValidateOptions struct {
	Code string
}

type GoogleAuthProvider interface {
	User(context.Context, *oauth2.Token) (User, error)
	Validate(context.Context, ValidateOptions) (*oauth2.Token, error)
}
