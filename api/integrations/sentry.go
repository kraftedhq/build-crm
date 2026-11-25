package integrations

import (
	"fmt"

	"github.com/getsentry/sentry-go"
	sentrygin "github.com/getsentry/sentry-go/gin"
	"github.com/gin-gonic/gin"
)

func SetupSentry(dsn string, traceSampleRate float64) (*gin.Engine, error) {
	err := sentry.Init(sentry.ClientOptions{
		Dsn:              dsn,
		EnableTracing:    true,
		TracesSampleRate: traceSampleRate,
	})
	if err != nil {
		return nil, fmt.Errorf("sentry initialization failed: %w", err)
	}

	app := gin.Default()

	app.Use(sentrygin.New(sentrygin.Options{}))

	return app, nil
}
