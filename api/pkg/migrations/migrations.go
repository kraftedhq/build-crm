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
		&workActivityModels.WorkActivityColumn{},
		&inventoryModels.MaterialAllocation{},
		&workActivityModels.WorkActivity{},
		&personnelModels.Personnel{},
		&personnelModels.Personnel{},
	)

	if err != nil {
		return err
	}

	columns := []workActivityModels.WorkActivityColumn{
		{Number: "kanban-col-planned", Name: "To do", Stage: "PLANNED", Position: 0},
		{Number: "kanban-col-in-progress", Name: "In progress", Stage: "IN_PROGRESS", Position: 1},
		{Number: "kanban-col-on-hold", Name: "On hold", Stage: "ON_HOLD", Position: 2},
		{Number: "kanban-col-done", Name: "Done", Stage: "DONE", Position: 3},
	}
	for _, column := range columns {
		if err := DB.Where("stage = ?", column.Stage).FirstOrCreate(&column).Error; err != nil {
			return err
		}
		if column.Stage == "PLANNED" && column.Name == "Planned" {
			if err := DB.Model(&column).Update("name", "To do").Error; err != nil {
				return err
			}
		}
	}

	return nil
}
