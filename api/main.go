package main

import (
	"log"

	"rbbuildings.co.uk/crm/pkg/database"
	"rbbuildings.co.uk/crm/pkg/routes"
	"rbbuildings.co.uk/crm/server"

	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(".env"); err != nil {
		log.Println(err)
	}

	if err := database.Config(); err != nil {
		log.Fatal("Database failed to start")
	}

	router, err := routes.Routes()
	if err != nil {
		log.Fatal("Routes failed to start:", err)
	}

	server.StartServer(router)
}
