package cli

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/getsentry/sentry-go"
	"github.com/kraftedhq/build-crm/crm/config"
	"github.com/kraftedhq/build-crm/crm/internal/datastore/postgres"
	"github.com/kraftedhq/build-crm/crm/internal/integrations"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/cache/rediscache"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/email"
	awsses "github.com/kraftedhq/build-crm/crm/internal/pkg/email/aws-ses"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/googleauth"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/jwttoken"
	watermillqueue "github.com/kraftedhq/build-crm/crm/internal/pkg/queues/watermill"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/util"
	"github.com/kraftedhq/build-crm/crm/server"
	"github.com/redis/go-redis/extra/redisotel/v9"
	"github.com/redis/go-redis/v9"
	"github.com/spf13/cobra"
	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
)

// @title CRM API
// @version 0.1.0
// @description CRM API documentation
// @host localhost:8080
// @BasePath /
// @schemes http https
func addHTTPCommand(c *cobra.Command, cfg *config.Config) {
	cmd := &cobra.Command{
		Use:   "http",
		Short: "Start the HTTP server",
		RunE: func(cmd *cobra.Command, args []string) error {
			logCfg := zap.NewProductionConfig()

			logCfg.EncoderConfig.EncodeTime = zapcore.ISO8601TimeEncoder
			if cfg.Env == config.EnvTypeDevelopment {
				logCfg.Encoding = "console"
				logCfg.EncoderConfig.EncodeLevel = zapcore.CapitalColorLevelEncoder
			}

			logger, err := logCfg.Build()
			if err != nil {
				return err
			}
			defer func() { _ = logger.Sync() }()

			h, _ := os.Hostname()
			logger = logger.With(
				zap.String("host", h),
				zap.String("app", "crm"),
				zap.String("component", "http"),
			)

			if err := integrations.SetupSentry(
				cfg.Sentry.DSN,
				cfg.Sentry.Environment,
				cfg.Sentry.Release,
				cfg.Sentry.TracesSampleRate,
			); err != nil {
				return err
			}

			defer sentry.Flush(sentry.DefaultFlushTimeout)

			opts, err := redis.ParseURL(cfg.Database.Redis.DSN)
			if err != nil {
				logger.Fatal("could not parse redis dsn", zap.Error(err))
			}

			redisClient := redis.NewClient(opts)

			if err := redisotel.InstrumentTracing(redisClient); err != nil {
				logger.Fatal("could not instrument tracing of redis client", zap.Error(err))
			}

			if err := redisotel.InstrumentMetrics(redisClient); err != nil {
				logger.Fatal(
					"could not instrument metrics collection of redis client",
					zap.Error(err),
				)
			}

			db, err := postgres.New(cfg, logger)
			if err != nil {
				logger.Fatal("failed to initialize database connection", zap.Error(err))
			}

			if err := runMigrations(logger, cfg); err != nil {
				logger.Fatal("could not run migrations",
					zap.Error(err))
			}

			logger.Info("database connection established successfully", zap.Int("port", cfg.HTTP.Port))

			userRepo := postgres.NewUserRepository(db)

			resourceRepos := server.ResourceRepositories{
				User:               postgres.NewUserRepository(db),
				EmailVerification:  postgres.NewEmailRepository(db),
				Password:           postgres.NewPasswordRepository(db),
				Customer:           postgres.NewCustomerRepository(db),
				Material:           postgres.NewMaterialRepository(db),
				Supplier:           postgres.NewSupplierRepository(db),
				Personnel:          postgres.NewPersonnelRepository(db),
				PersonnelTitle:     postgres.NewPersonnelTitleRepository(db),
				Department:         postgres.NewDepartmentRepository(db),
				Quotation:          postgres.NewQuotationRepository(db),
				QuotationLine:      postgres.NewQuotationLineRepository(db),
				WorkActivity:       postgres.NewWorkActivityRepository(db),
				WorkActivityColumn: postgres.NewWorkActivityColumnRepository(db),
				Warehouse:          postgres.NewWarehouseRepository(db),
				InventoryItem:      postgres.NewInventoryItemRepository(db),
				StockMovement:      postgres.NewStockMovementRepository(db),
				MaterialAllocation: postgres.NewMaterialAllocationRepository(db),
				Requisition:        postgres.NewRequisitionRepository(db),
				PurchaseOrder:      postgres.NewPurchaseOrderRepository(db),
				Bid:                postgres.NewBidRepository(db),
				Project:            postgres.NewProjectRepository(db),
				Contract:           postgres.NewContractRepository(db),
				Payroll:            postgres.NewPayrollRepository(db),
				DashboardMetrics:   postgres.NewDashboardMetricsRepository(db),
			}
			tokenManager := jwttoken.New(cfg)
			googleAuth := googleauth.NewGoogle(cfg)

			var emailClient email.Client

			emailClient, err = awsses.New(cfg)
			if err != nil {
				logger.Fatal("could not set up email client", zap.Error(err))
			}

			queueHandler, err := watermillqueue.New(
				redisClient, util.DeRef(cfg),
				logger, emailClient, userRepo)
			if err != nil {
				logger.Fatal("could not set up watermill queue", zap.Error(err))
			}

			go func() {
				queueHandler.Start(context.Background())
			}()

			redisCache, err := rediscache.New(redisClient)
			if err != nil {
				logger.Fatal("could not set up redis cache", zap.Error(err))
			}

			srv, cleanupSrv := server.New(
				logger, util.DeRef(cfg), userRepo,
				tokenManager, queueHandler,
				googleAuth, redisCache,
				resourceRepos,
			)

			sig := make(chan os.Signal, 1)
			signal.Notify(sig, os.Interrupt, syscall.SIGTERM)

			go func() {
				if err := srv.ListenAndServe(); err != nil &&
					!errors.Is(err, http.ErrServerClosed) {
					logger.Error("unexpected error with http server", zap.Error(err))
				}
			}()

			logger.Info("crm server started successfully on port", zap.Int("port", cfg.HTTP.Port))

			<-sig

			logger.Info("shutting down crm server")

			ctx := context.Background()
			cleanupSrv(ctx)

			if err := db.Close(); err != nil {
				logger.Error("could not close db", zap.Error(err))
			}

			_ = logger.Sync()
			logger.Info("shutdown complete")

			return nil
		},
	}

	c.AddCommand(cmd)
}
