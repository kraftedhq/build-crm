package models

import (
	"time"

	"gorm.io/gorm"
)

type WorkActivity struct {
	gorm.Model
	Number              string    `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	Title               string    `gorm:"type:varchar(255);not null" json:"title"`
	Stage               string    `gorm:"type:varchar(50);not null;default:'PLANNED'" json:"stage"`
	Position            int       `gorm:"not null;default:0" json:"position"`
	CustomerNumber      string    `gorm:"type:varchar(36);index" json:"customer_number"`
	Address             string    `gorm:"type:varchar(500)" json:"address"`
	Description         string    `gorm:"type:text" json:"description"`
	AssignedPerson      string    `gorm:"type:varchar(36);not null" json:"assigned_person"`
	Estimate            float64   `gorm:"not null;default:0" json:"estimate"`
	Notes               string    `gorm:"type:text" json:"notes"`
	PeopleInvolved      string    `gorm:"type:text" json:"people_involved"`
	ToolsNeeded         string    `gorm:"type:text" json:"tools_needed"`
	InCharge            string    `gorm:"type:varchar(36);not null" json:"in_charge"`
	StartDate           time.Time `gorm:"not null" json:"start_date"`
	EstimatedCompletion time.Time `gorm:"not null" json:"estimated_completion_date"`
}

type WorkActivityColumn struct {
	gorm.Model
	Number   string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	Name     string `gorm:"type:varchar(100);not null" json:"name"`
	Stage    string `gorm:"type:varchar(50);not null;uniqueIndex" json:"stage"`
	Position int    `gorm:"not null;default:0" json:"position"`
}
