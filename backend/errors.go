package crm

import "strings"

var ErrDuplicateRecord = CRMError("duplicate key value violates unique constraint")

type CRMError string

func (m CRMError) Error() string { return string(m) }

func IsDuplicateUniqueError(e error) bool {
	if e == nil {
		return false
	}

	return strings.Contains(e.Error(), "duplicate key value violates unique constraint")
}
