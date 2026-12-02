package watermillqueue

import (
	"bytes"
	"context"
	"encoding/json"
	"strings"
	"text/template"

	"github.com/ThreeDotsLabs/watermill/message"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/email"
	queue "github.com/kraftedhq/build-crm/crm/internal/pkg/queues"
	"go.uber.org/zap"
)

func (t *WatermillClient) sendEmailVerification(msg *message.Message) error {
	ctx, span := tracer.Start(context.Background(),
		"sendEmailVerification")

	defer span.End()

	var opts queue.EmailVerificationOptions

	if err := json.NewDecoder(bytes.NewBuffer(msg.Payload)).
		Decode(&opts); err != nil {
		return err
	}

	logger := t.logger.With(zap.String("method", "sendEmailVerification"))

	logger.Debug("sending email to user")

	tmpl, err := template.New("template").Parse(email.EmailVerificationTemplate)
	if err != nil {
		logger.Error("could not parse email template", zap.Error(err))
		return err
	}

	user, err := t.userRepo.List(ctx, &crm.FindUserOptions{
		ID: opts.UserID,
	})
	if err != nil {
		logger.Error("could not fetch user from database", zap.Error(err))
		return err
	}

	link := t.cfg.Frontend.AppURL + "/email-verify?token=" + opts.Token

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, map[string]string{
		"FullName": strings.Split(user.FullName, " ")[0],
		"Link":     link,
	}); err != nil {
		logger.Error("could not embed content in template", zap.Error(err))
		return err
	}

	emailOpts := email.SendOptions{
		HTML:      buf.String(),
		Sender:    t.cfg.Email.Sender,
		Recipient: user.Email,
		Subject:   "Verify your account to get started with CRM",
		DKIM: struct {
			Sign       bool
			PrivateKey []byte
		}{
			Sign:       false,
			PrivateKey: []byte(""),
		},
	}

	_, err = t.emailClient.Send(ctx, emailOpts)
	if err != nil {
		logger.Error("could not send email", zap.Error(err))
		return err
	}

	return nil
}

func (t *WatermillClient) sendPasswordResetEmail(msg *message.Message) error {
	ctx, span := tracer.Start(context.Background(),
		"sendPasswordResetEmail")

	defer span.End()

	var opts queue.ResetPasswordOptions

	if err := json.NewDecoder(bytes.NewBuffer(msg.Payload)).
		Decode(&opts); err != nil {
		return err
	}

	logger := t.logger.With(zap.String("method", "sendPasswordResetEmail"))

	logger.Debug("sending email to user")

	tmpl, err := template.New("template").Parse(email.ResetPasswordTemplate)
	if err != nil {
		logger.Error("could not parse email template", zap.Error(err))
		return err
	}

	user, err := t.userRepo.List(ctx, &crm.FindUserOptions{
		ID: opts.UserID,
	})
	if err != nil {
		logger.Error("could not fetch user from database", zap.Error(err))
		return err
	}

	link := t.cfg.Frontend.AppURL + "/reset-password?token=" + opts.Token

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, map[string]string{
		"FullName": strings.Split(user.FullName, " ")[0],
		"Link":     link,
	}); err != nil {
		logger.Error("could not embed content in template", zap.Error(err))
		return err
	}

	emailOpts := email.SendOptions{
		HTML:      buf.String(),
		Sender:    t.cfg.Email.Sender,
		Recipient: user.Email,
		Subject:   "Reset your CRM password",
		DKIM: struct {
			Sign       bool
			PrivateKey []byte
		}{
			Sign:       false,
			PrivateKey: []byte(""),
		},
	}

	_, err = t.emailClient.Send(ctx, emailOpts)
	if err != nil {
		logger.Error("could not send email", zap.Error(err))
		return err
	}

	return nil
}
