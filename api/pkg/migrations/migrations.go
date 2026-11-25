package migrations

import (
	"gorm.io/gorm"
	authModels "rbbuildings.co.uk/crm/domain/auth/models"
	customerModels "rbbuildings.co.uk/crm/domain/customer/models"
	inventoryModels "rbbuildings.co.uk/crm/domain/inventory/models"
	materialModels "rbbuildings.co.uk/crm/domain/material-prices/models"
	personnelModels "rbbuildings.co.uk/crm/domain/personnel/models"
	quotationModel "rbbuildings.co.uk/crm/domain/quotation/models"
	workActivityModels "rbbuildings.co.uk/crm/domain/work-activities/models"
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
