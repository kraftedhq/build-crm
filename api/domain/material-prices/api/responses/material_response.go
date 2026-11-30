package responses

import "time"

type MaterialResponse struct {
	Number         string    `json:"number"`
	Name           string    `json:"name"`
	UnitCost       float64   `json:"unit_cost"`
	NameIdentifier string    `json:"name_identifier"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
