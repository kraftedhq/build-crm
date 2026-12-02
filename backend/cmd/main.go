package main

import (
	"log"
	"os"

	"github.com/kraftedhq/build-crm/crm/cmd/cli"
)

func main() {
	if err := os.Setenv("TZ", ""); err != nil {
		log.Fatal(err)
	}

	if err := cli.Execute(); err != nil {
		log.Fatal(err)
	}
}
