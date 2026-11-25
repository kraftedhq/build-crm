package migrations

import (
	"gorm.io/gorm"
	authModels "rbbuildings.co.uk/crm/domain/auth/models"
	customerModels "rbbuildings.co.uk/crm/domain/customer/models"
	materialModels "rbbuildings.co.uk/crm/domain/material-prices/models"
	quotationModel "rbbuildings.co.uk/crm/domain/quotation/models"
)

func Init(DB *gorm.DB) error {
	err := DB.Debug().AutoMigrate(
		&authModels.User{},
		&authModels.UserPassword{},
		&authModels.PasswordReset{},
		&customerModels.CustomerNumber{},
		&customerModels.Customer{},
		&materialModels.MaterialPrice{},
		&quotationModel.QuotationNumber{},
		&quotationModel.Quotation{},
	)

	return err
}
