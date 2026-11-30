package migrations

import (
	"gorm.io/gorm"
	authModels "krafted.africa/crm/domain/auth/models"
	customerModels "krafted.africa/crm/domain/customer/models"
	inventoryModels "krafted.africa/crm/domain/inventory/models"
	materialModels "krafted.africa/crm/domain/material-prices/models"
	personnelModels "krafted.africa/crm/domain/personnel/models"
	quotationModel "krafted.africa/crm/domain/quotation/models"
	workActivityModels "krafted.africa/crm/domain/work-activities/models"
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
		&quotationModel.QuotationLine{},
		&quotationModel.QuotationParty{},
		&quotationModel.QuotationSequence{},
		&inventoryModels.Warehouse{},
		&inventoryModels.InventoryItem{},
		&inventoryModels.StockMovement{},
		&inventoryModels.MaterialAllocation{},
		&workActivityModels.WorkActivity{},
		&inventoryModels.MaterialAllocation{},
		&workActivityModels.WorkActivity{},
		&personnelModels.Personnel{},
		&personnelModels.Personnel{},
	)

	return err
}
