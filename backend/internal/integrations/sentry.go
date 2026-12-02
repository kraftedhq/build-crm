package integrations

import (
	"fmt"

	"github.com/getsentry/sentry-go"
)

func SetupSentry(dsn, environment, release string, tracesSampleRate float64) error {
	if dsn == "" {
		return nil
	}

	if err := sentry.Init(sentry.ClientOptions{
		Dsn:              dsn,
		Environment:      environment,
		Release:          release,
		EnableTracing:    true,
		TracesSampleRate: tracesSampleRate,
	}); err != nil {
		return fmt.Errorf("sentry initialization failed: %w", err)
	}

	return nil
}
