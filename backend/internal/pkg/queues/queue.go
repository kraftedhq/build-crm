package queue

import (
	"bytes"
	"context"
	"encoding/json"
	"io"

	"github.com/google/uuid"
	"github.com/kraftedhq/build-crm/crm"
)

// ENUM(billing_trial_ending,billing_create_customer,
// invite_team_member,subscription_expired, verify_email,
// save_event, save_audit_log, save_session, alert, reset_password, reset_password_success)
type QueueTopic string

type Message struct {
	ID       string
	Metadata map[string]string
	Data     []byte
}

type QueueHandler interface {
	io.Closer
	Add(context.Context, QueueTopic, any) error
	Start(context.Context)
}

func ToPayload(m any) []byte {
	b := new(bytes.Buffer)

	_ = json.NewEncoder(b).Encode(m)

	return b.Bytes()
}

type EmailVerificationOptions struct {
	UserID uuid.UUID
	Token  string
}

type InviteUserOptions struct {
	Email        crm.Email
	Organization uuid.UUID
	Token        string
}

type ResetPasswordOptions struct {
	UserID uuid.UUID
	Token  string
}
