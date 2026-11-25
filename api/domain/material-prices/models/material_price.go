package models

import (
	"strings"

	"gorm.io/gorm"
)

type MaterialPrice struct {
	gorm.Model
	Number         string  `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	Name           string  `gorm:"type:varchar(100);not null" json:"name"`
	NameIdentifier string  `gorm:"type:varchar(100);" json:"name_identifier"`
	UnitCost       float64 `json:"unit_cost"`
}

func FormatNameIdentifier(name string) string {
	replacer := strings.NewReplacer(" ", "_", "-", "", "(", "", ")", "", "@", "", ".", "")
	return strings.ToLower(replacer.Replace(name))
}

func (materialPrice *MaterialPrice) BeforeCreate(tx *gorm.DB) (err error) {
	materialPrice.NameIdentifier = FormatNameIdentifier(materialPrice.Name)
	return nil
}

func (materialPrice *MaterialPrice) BeforeUpdate(tx *gorm.DB) (err error) {
	materialPrice.NameIdentifier = FormatNameIdentifier(materialPrice.Name)
	return nil
}
