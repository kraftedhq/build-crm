package responses

type MaterialResponse struct {
	Number         string  `json:"number"`
	Name           string  `json:"name"`
	UnitCost       float64 `json:"unit_cost"`
	NameIdentifier string  `json:"name_identifier"`
}
