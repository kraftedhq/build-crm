package server

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/getsentry/sentry-go"
	sentryhttp "github.com/getsentry/sentry-go/http"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/go-chi/httprate"
	"github.com/gorilla/csrf"
	"github.com/riandyrn/otelchi"
	httpSwagger "github.com/swaggo/http-swagger/v2"

	"github.com/kraftedhq/build-crm/crm"
	"github.com/kraftedhq/build-crm/crm/config"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/cache"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/googleauth"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/jwttoken"
	queue "github.com/kraftedhq/build-crm/crm/internal/pkg/queues"
	_ "github.com/kraftedhq/build-crm/crm/swagger"
	"go.uber.org/zap"
)

func New(
	logger *zap.Logger,
	cfg config.Config,
	userRepo crm.UserRepository,
	jwtTokenManager jwttoken.JWTokenManager,
	queueHandler queue.QueueHandler,
	googleAuthProvider googleauth.GoogleAuthProvider,
	redisCache cache.Cache,
	resourceRepositories ...ResourceRepositories,
) (*http.Server, func(context.Context)) {
	if err := cfg.Validate(); err != nil {
		logger.Fatal("invalid configuration", zap.Error(err))
		return nil, nil
	}

	sentryHandler := sentryhttp.New(sentryhttp.Options{
		Repanic:         true,
		WaitForDelivery: true,
		Timeout:         sentry.DefaultFlushTimeout,
	})

	srv := &http.Server{
		Addr: fmt.Sprintf(":%d", cfg.HTTP.Port),
		Handler: sentryHandler.Handle(setUpRoutes(
			logger, cfg, userRepo,
			jwtTokenManager,
			queueHandler,
			googleAuthProvider, redisCache,
			resourceRepositories...,
		)),
	}

	cleanupOtelResources := InitOTELCapabilities(cfg, logger)

	return srv, func(ctx context.Context) {
		defer cleanupOtelResources()

		logger.Info("Shutting down HTTP server gracefully...")

		shutdownCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()

		if err := srv.Shutdown(shutdownCtx); err != nil {
			logger.Error("Server forced to shutdown", zap.Error(err))
		} else {
			logger.Info("Server stopped cleanly")
		}
	}
}

func setUpRoutes(
	logger *zap.Logger,
	cfg config.Config,
	userRepo crm.UserRepository,
	jwtTokenManager jwttoken.JWTokenManager,
	queueHandler queue.QueueHandler,
	googleAuthProvider googleauth.GoogleAuthProvider,
	_ cache.Cache,
	resourceRepositories ...ResourceRepositories,
) http.Handler {
	router := chi.NewRouter()

	router.Use(middleware.RequestID)
	router.Use(writeRequestIDHeader)
	router.Use(zapRequestLogger(logger, cfg.Env == config.EnvTypeDevelopment))
	router.Use(middleware.RealIP)
	router.Use(httprate.Limit(100, time.Minute, httprate.WithKeyFuncs(HTTPThrottleKeyFunc)))
	router.Use(CSRFMiddleware([]byte(cfg.CSRFSecret), cfg))
	router.Use(
		middleware.AllowContentType("application/json", "multipart/form-data"))
	router.Use(securityHeaders)
	router.Use(xssProtection)
	router.Use(
		otelchi.Middleware("crm.server",
			otelchi.WithChiRoutes(router)))

	router.Use(cors.Handler(cors.Options{
		AllowedOrigins: []string{cfg.Frontend.AppURL},
		AllowedMethods: []string{"GET", "POST", "PUT", "OPTIONS", "DELETE", "PATCH"},
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
			"X-CSRF-Token",
			"X-Request-ID",
			"User-Number",
			"User-Role",
		},
		ExposedHeaders:   []string{"X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	if cfg.Env == config.EnvTypeDevelopment {
		go func() {
			r := chi.NewRouter()

			r.Get("/swagger/*", httpSwagger.Handler(
				httpSwagger.URL(
					fmt.Sprintf("http://localhost:%d/swagger/doc.json", cfg.HTTP.Swagger.Port),
				),
			))

			if err := http.ListenAndServe(
				fmt.Sprintf(":%d", cfg.HTTP.Swagger.Port),
				r,
			); err != nil {
				logger.Error("error with swagger server", zap.Error(err))
			}
		}()
	}

	var resources ResourceRepositories
	if len(resourceRepositories) > 0 {
		resources = resourceRepositories[0]
	}

	auth := &authHandler{
		userRepo:          userRepo,
		googleCfg:         googleAuthProvider,
		cfg:               cfg,
		tokenManager:      jwtTokenManager,
		queue:             queueHandler,
		emailVerification: resources.EmailVerification,
		passwordRepo:      resources.Password,
	}
	userManagement := &userManagementHandler{repo: userRepo}

	customer := &customerHandler{
		repo: resources.Customer,
	}
	supplier := &supplierHandler{
		repo: resources.Supplier,
	}
	personnel := &personnelHandler{
		repo: resources.Personnel,
	}
	personnelTitle := &personnelTitleHandler{
		repo: resources.PersonnelTitle,
	}
	department := &departmentHandler{
		repo: resources.Department,
	}
	payroll := &payrollHandler{
		repo: resources.Payroll,
	}
	material := &materialHandler{
		repo: resources.Material,
	}
	quotation := &quotationHandler{
		repo: resources.Quotation,
	}
	workActivity := &workActivityHandler{
		repo:       resources.WorkActivity,
		columnRepo: resources.WorkActivityColumn,
	}
	warehouse := &warehouseHandler{
		repo: resources.Warehouse,
	}
	inventory := &inventoryHandler{
		items:       resources.InventoryItem,
		allocations: resources.MaterialAllocation,
		movements:   resources.StockMovement,
		materials:   resources.Material,
		warehouses:  resources.Warehouse,
		projects:    resources.Project,
	}
	requisition := &requisitionHandler{
		repo: resources.Requisition,
	}
	purchaseOrder := &purchaseOrderHandler{
		repo: resources.PurchaseOrder,
	}
	bid := &bidHandler{
		repo: resources.Bid,
	}
	project := &projectHandler{
		repo: resources.Project,
	}
	contract := &contractHandler{
		repo: resources.Contract,
	}
	metrics := &metricsHandler{
		repo: resources.DashboardMetrics,
	}

	router.Route("/v1", func(r chi.Router) {
		r.Get("/csrf-token", func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")

			if err := json.NewEncoder(w).Encode(struct {
				Token string `json:"csrf_token"`
			}{Token: csrf.Token(r)}); err != nil {
				logger.Error("could not encode CSRF token response", zap.Error(err))
			}
		})

		r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)

			const body = `{"status":"OK","service":"All services operational"}`

			if _, err := io.WriteString(w, body); err != nil {
				logger.Error("could not write health response", zap.Error(err))
			}
		})

		r.NotFound(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusNotFound)

			const body = `{"status":"NotFound","error":"not found"}`

			if _, err := io.WriteString(w, body); err != nil {
				logger.Error("could not write not-found response", zap.Error(err))
			}
		})

		r.Route("/auth", func(r chi.Router) {
			r.Post(
				"/connect/{provider}",
				WrapCRMHTTPHandler(logger, auth.login, cfg, "Auth.provider"),
			)
			r.Post("/register", WrapCRMHTTPHandler(logger, auth.emailSignUp, cfg, "Auth.register"))
			r.Post(
				"/reset-password",
				WrapCRMHTTPHandler(logger, auth.resetPassword, cfg, "Auth.resetPassword"),
			)
			r.Post(
				"/forgot-password",
				WrapCRMHTTPHandler(
					logger,
					auth.requestPasswordReset,
					cfg,
					"Auth.requestPasswordReset",
				),
			)
		})

		r.Group(func(r chi.Router) {
			r.Use(requireAuthentication(logger, jwtTokenManager, cfg, userRepo))
			r.Route("/users", func(r chi.Router) {
				r.Use(requireAdminUser)
				r.Get("/", WrapCRMHTTPHandler(logger, userManagement.listAll, cfg, "User.list"))
				r.Get("/{reference}", WrapCRMHTTPHandler(logger, userManagement.get, cfg, "User.get"))
				r.Patch("/{reference}", WrapCRMHTTPHandler(logger, userManagement.update, cfg, "User.update"))
			})

			r.Route("/auth/account", func(r chi.Router) {
				r.Get("/me", WrapCRMHTTPHandler(logger, auth.fetchCurrentUser, cfg, "Auth.me"))
				r.Post(
					"/invite",
					WrapCRMHTTPHandler(
						logger,
						auth.inviteUserByEmail,
						cfg,
						"Auth.inviteUserByEmail",
					),
				)
				r.Patch(
					"/edit",
					WrapCRMHTTPHandler(logger, auth.editProfile, cfg, "Auth.editProfile"),
				)
			})

			r.Route("/customers", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, customer.listAll, cfg, "Customer.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, customer.create, cfg, "Customer.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, customer.list, cfg, "Customer.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, customer.update, cfg, "Customer.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, customer.delete, cfg, "Customer.delete"),
					)
				})
			})

			r.Route("/suppliers", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, supplier.listAll, cfg, "Supplier.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, supplier.create, cfg, "Supplier.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, supplier.list, cfg, "Supplier.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, supplier.update, cfg, "Supplier.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, supplier.delete, cfg, "Supplier.delete"),
					)
				})
			})

			r.Route("/personnel", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, personnel.listAll, cfg, "Personnel.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, personnel.create, cfg, "Personnel.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, personnel.list, cfg, "Personnel.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, personnel.update, cfg, "Personnel.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, personnel.delete, cfg, "Personnel.delete"),
					)
				})
			})

			r.Route("/personnel-titles", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, personnelTitle.listAll, cfg, "PersonnelTitle.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, personnelTitle.create, cfg, "PersonnelTitle.create"))
			})

			r.Route("/departments", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, department.listAll, cfg, "Department.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, department.create, cfg, "Department.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, department.list, cfg, "Department.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, department.update, cfg, "Department.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, department.delete, cfg, "Department.delete"))
				})
			})

			r.Route("/payrolls", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, payroll.listAll, cfg, "Payroll.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, payroll.create, cfg, "Payroll.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, payroll.list, cfg, "Payroll.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, payroll.update, cfg, "Payroll.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, payroll.delete, cfg, "Payroll.delete"),
					)
				})
			})

			r.Route("/materials", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, material.listAll, cfg, "Material.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, material.create, cfg, "Material.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, material.list, cfg, "Material.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, material.update, cfg, "Material.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, material.delete, cfg, "Material.delete"),
					)
				})
			})
			r.Route("/material-prices", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, material.listPrices, cfg, "MaterialPrice.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, material.create, cfg, "MaterialPrice.create"))
				r.Get("/search", WrapCRMHTTPHandler(logger, material.listPrices, cfg, "MaterialPrice.search"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, material.listPrice, cfg, "MaterialPrice.fetch"))
					r.Patch("/", WrapCRMHTTPHandler(logger, material.update, cfg, "MaterialPrice.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, material.delete, cfg, "MaterialPrice.delete"))
				})
			})

			r.Route("/quotations", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, quotation.listAll, cfg, "Quotation.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, quotation.create, cfg, "Quotation.create"))
				r.Get(
					"/customers/{reference}",
					WrapCRMHTTPHandler(logger, quotation.listByCustomer, cfg, "Quotation.listByCustomer"),
				)
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, quotation.list, cfg, "Quotation.list"))
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, quotation.update, cfg, "Quotation.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, quotation.delete, cfg, "Quotation.delete"),
					)
				})
			})

			r.Route("/work-activities", func(r chi.Router) {
				r.Get("/board", WrapCRMHTTPHandler(logger, workActivity.getBoard, cfg, "WorkActivity.board"))
				r.Patch(
					"/board/columns/reorder",
					WrapCRMHTTPHandler(logger, workActivity.reorderColumns, cfg, "WorkActivity.reorderColumns"),
				)
				r.Patch(
					"/board/{reference}/move",
					WrapCRMHTTPHandler(logger, workActivity.move, cfg, "WorkActivity.move"),
				)
				r.Get("/", WrapCRMHTTPHandler(logger, workActivity.listAll, cfg, "WorkActivity.list"))
				r.Post(
					"/",
					WrapCRMHTTPHandler(logger, workActivity.create, cfg, "WorkActivity.create"),
				)
				r.Route("/{reference}", func(r chi.Router) {
					r.Get(
						"/",
						WrapCRMHTTPHandler(logger, workActivity.list, cfg, "WorkActivity.list"),
					)
					r.Patch(
						"/",
						WrapCRMHTTPHandler(logger, workActivity.update, cfg, "WorkActivity.update"),
					)
					r.Delete(
						"/",
						WrapCRMHTTPHandler(logger, workActivity.delete, cfg, "WorkActivity.delete"),
					)
				})
			})

			r.Route("/warehouses", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, warehouse.listAll, cfg, "Warehouse.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, warehouse.create, cfg, "Warehouse.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, warehouse.list, cfg, "Warehouse.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, warehouse.update, cfg, "Warehouse.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, warehouse.delete, cfg, "Warehouse.delete"))
				})
			})

			r.Route("/inventory", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, inventory.listItems, cfg, "Inventory.list"))
				r.Post("/items", WrapCRMHTTPHandler(logger, inventory.createItem, cfg, "Inventory.create"))
				r.Get("/warehouses", WrapCRMHTTPHandler(logger, inventory.listWarehouses, cfg, "Inventory.warehouses"))
				r.Post(
					"/movements",
					WrapCRMHTTPHandler(logger, inventory.createMovement, cfg, "Inventory.createMovement"),
				)
				r.Get("/movements", WrapCRMHTTPHandler(logger, inventory.listMovements, cfg, "Inventory.movements"))
				r.Post(
					"/allocations",
					WrapCRMHTTPHandler(logger, inventory.createAllocation, cfg, "Inventory.createAllocation"),
				)
				r.Get(
					"/allocations",
					WrapCRMHTTPHandler(logger, inventory.listAllocations, cfg, "Inventory.allocations"),
				)
				r.Get("/{reference}", WrapCRMHTTPHandler(logger, inventory.listItem, cfg, "Inventory.get"))
				r.Patch("/{reference}", WrapCRMHTTPHandler(logger, inventory.updateItem, cfg, "Inventory.update"))
				r.Delete("/{reference}", WrapCRMHTTPHandler(logger, inventory.deleteItem, cfg, "Inventory.delete"))
			})

			r.Route("/requisitions", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, requisition.listAll, cfg, "Requisition.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, requisition.create, cfg, "Requisition.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, requisition.list, cfg, "Requisition.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, requisition.update, cfg, "Requisition.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, requisition.delete, cfg, "Requisition.delete"))
				})
			})

			r.Route("/purchasing", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, purchaseOrder.listAll, cfg, "PurchaseOrder.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, purchaseOrder.create, cfg, "PurchaseOrder.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, purchaseOrder.list, cfg, "PurchaseOrder.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, purchaseOrder.update, cfg, "PurchaseOrder.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, purchaseOrder.delete, cfg, "PurchaseOrder.delete"))
				})
			})

			r.Route("/bidding", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, bid.listAll, cfg, "Bid.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, bid.create, cfg, "Bid.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, bid.list, cfg, "Bid.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, bid.update, cfg, "Bid.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, bid.delete, cfg, "Bid.delete"))
				})
			})

			r.Route("/projects", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, project.listAll, cfg, "Project.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, project.create, cfg, "Project.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, project.list, cfg, "Project.get"))
					r.Patch("/", WrapCRMHTTPHandler(logger, project.update, cfg, "Project.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, project.delete, cfg, "Project.delete"))
				})
			})

			r.Route("/contracts", func(r chi.Router) {
				r.Get("/", WrapCRMHTTPHandler(logger, contract.listAll, cfg, "Contract.list"))
				r.Post("/", WrapCRMHTTPHandler(logger, contract.create, cfg, "Contract.create"))
				r.Route("/{reference}", func(r chi.Router) {
					r.Get("/", WrapCRMHTTPHandler(logger, contract.list, cfg, "Contract.list"))
					r.Patch("/", WrapCRMHTTPHandler(logger, contract.update, cfg, "Contract.update"))
					r.Delete("/", WrapCRMHTTPHandler(logger, contract.delete, cfg, "Contract.delete"))
				})
			})

			r.Get("/metrics", WrapCRMHTTPHandler(logger, metrics.getDashboardMetrics, cfg, "Metrics.dashboard"))
		})
	})

	return router
}
