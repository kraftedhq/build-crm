package models

import "gorm.io/gorm"

type Personnel struct {
	gorm.Model
	Number     string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	Name       string `gorm:"type:varchar(255);not null" json:"name"`
	Email      string `gorm:"type:varchar(255);index" json:"email"`
	Phone      string `gorm:"type:varchar(50)" json:"phone"`
	Role       string `gorm:"type:varchar(100)" json:"role"`
	JobTitle   string `gorm:"type:varchar(100)" json:"job_title"`
	Department string `gorm:"type:varchar(100)" json:"department"`
	Address    string `gorm:"type:varchar(500)" json:"address"`
	Status     string `gorm:"type:varchar(20);not null;default:'ACTIVE'" json:"status"`
	Notes      string `gorm:"type:text" json:"notes"`
}
