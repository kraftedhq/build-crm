package models

import (
	"errors"
	"html"
	"strings"

	"github.com/badoux/checkmail"
	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Number    string `gorm:"primaryKey;type:varchar(36);not null;unique" json:"number"`
	FirstName string `gorm:"type:text;size:255;not null;" json:"firstname"`
	OtherName string `gorm:"type:text;size:255;" json:"othername"`
	Email     string `gorm:"type:text;size:100;not null;unique" json:"email"`
	Phone     string `gorm:"type:text;size:20;not null;unique;" json:"phone"`
	Role      string `gorm:"type:text;size:100;" json:"role"`
	IsAdmin   bool   `gorm:"default:false;" json:"IsAdmin"`
	Status    string `json:"status" gorm:"size:100;not null"`
}

func (u *User) Prepare() {
	u.Email = html.EscapeString(strings.TrimSpace(u.Email))
	u.FirstName = html.EscapeString(strings.TrimSpace(u.FirstName))
	u.OtherName = html.EscapeString(strings.TrimSpace(u.OtherName))
	u.Email = html.EscapeString(strings.TrimSpace(u.Email))
	u.Phone = html.EscapeString(strings.TrimSpace(u.Phone))
	u.Role = html.EscapeString(strings.TrimSpace(u.Role))
}

func (u *User) GetByEmail(db *gorm.DB, email string) (bool, error) {
	var user User

	result := db.Where("email = ?", email).First(&user).Error
	if result == gorm.ErrRecordNotFound {
		return false, nil

	} else if result != nil {
		return false, result
	}

	return true, nil
}

func (u *User) GetUserByPhone(db *gorm.DB, phone string) (bool, error) {
	var user User

	result := db.Where("phone = ?", phone).First(&user)
	if result.Error == gorm.ErrRecordNotFound {
		return false, nil

	} else if result.Error != nil {
		return false, result.Error
	}

	return true, nil
}

func (u *User) Validate(action string) error {
	switch strings.ToLower(action) {
	case "update":

		if u.FirstName == "" {
			return errors.New("first name is required")
		}
		if u.OtherName == "" {
			return errors.New("other name is required")
		}
		if u.Phone == "" {
			return errors.New("phone number is required")
		}
		if u.Email == "" {
			return errors.New("email is required")
		}
		if err := checkmail.ValidateFormat(u.Email); err != nil {
			return errors.New("email is invalid")
		}

		return nil
	case "login":
		if err := checkmail.ValidateFormat(u.Email); err != nil {
			return errors.New("email is invalid")
		}

		return nil

	default:
		if u.FirstName == "" {
			return errors.New("first name is required")
		}
		if u.Status == "" {
			return errors.New("status is required")
		}
		if u.Phone == "" {
			return errors.New("phone number is required")
		}
		if u.Email == "" {
			return errors.New("email is required")
		}
		if err := checkmail.ValidateFormat(u.Email); err != nil {
			return errors.New("email is invalid")
		}

		return nil
	}
}
