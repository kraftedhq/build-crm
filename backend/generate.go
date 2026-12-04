package crm

// Swagger generation
//
//go:generate swag init --output swagger -g swagger.go
//
//switch swagger v2 to v3
//go:generate go run tools/v3gen/main.go
//
//
// Enum generation
//go:generate go-enum -f=customer.go -f=inventory.go -f=personnel.go -f=quotation.go -f=requisition.go -f=purchase.go -f=bidding.go -f=subcontract.go -f=supplier.go -f=user.go -f=work_activity.go -f=payroll.go
//
// Mocks generation
//go:generate mockgen -source=customer.go -destination=mocks/customer.go -package=crm_mocks
//go:generate mockgen -source=email_verification.go -destination=mocks/email_verification.go -package=crm_mocks
//go:generate mockgen -source=inventory.go -destination=mocks/inventory.go -package=crm_mocks
//go:generate mockgen -source=material.go -destination=mocks/material.go -package=crm_mocks
//go:generate mockgen -source=password_reset.go -destination=mocks/password_reset.go -package=crm_mocks
//go:generate mockgen -source=password.go -destination=mocks/password.go -package=crm_mocks
//go:generate mockgen -source=personnel.go -destination=mocks/personnel.go -package=crm_mocks
//go:generate mockgen -source=quotation.go -destination=mocks/quotation.go -package=crm_mocks
//go:generate mockgen -source=supplier.go -destination=mocks/supplier.go -package=crm_mocks
//go:generate mockgen -source=user.go -destination=mocks/user.go -package=crm_mocks
//go:generate mockgen -source=work_activity.go -destination=mocks/work_activity.go -package=crm_mocks
//go:generate mockgen -source=internal/pkg/cache/cache.go -destination=mocks/cache.go -package=crm_mocks
//go:generate mockgen -source=internal/pkg/email/email.go -destination=mocks/email.go -package=crm_mocks
//go:generate mockgen -source=internal/pkg/googleauth/google_auth.go -destination=internal/pkg/googleauth/mocks/google_auth.go -package=googleauth_mocks
//go:generate mockgen -source=internal/pkg/jwttoken/jwt.go -destination=internal/pkg/jwttoken/mocks/token.go -package=crm_mocks
//go:generate mockgen -source=internal/pkg/queues/queue.go -destination=mocks/queue.go -package=crm_mocks
//go:generate mockgen -source=requisition.go -destination=mocks/requisition.go -package=crm_mocks
//go:generate mockgen -source=purchase.go -destination=mocks/purchase.go -package=crm_mocks
//go:generate mockgen -source=bidding.go -destination=mocks/bidding.go -package=crm_mocks
//go:generate mockgen -source=subcontract.go -destination=mocks/subcontract.go -package=crm_mocks
//go:generate mockgen -source=payroll.go -destination=mocks/payroll.go -package=crm_mocks
