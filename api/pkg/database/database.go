package database

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/joho/godotenv"
	slogGorm "github.com/orandin/slog-gorm"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"krafted.africa/crm/pkg/migrations"
)

var (
	DB  *gorm.DB
	err error
)

func Config() error {
	err = godotenv.Load(".env")
	if err != nil {
		log.Println("failed to load .env")
	}

	gormLogger := slogGorm.New(slogGorm.WithIgnoreTrace())

	dbUsername := os.Getenv("DB_USER")
	password := os.Getenv("DB_PASSWORD")
	dbName := os.Getenv("DB_NAME")
	dbHost := os.Getenv("DB_HOST")
	dbPort := os.Getenv("DB_PORT")

	dsn := fmt.Sprintf(
		"host=%s dbname=%s user=%s password=%s port=%s TimeZone=Africa/Nairobi",
		dbHost, dbName, dbUsername, password, dbPort)

	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: gormLogger,
	})

	if err != nil {
		fmt.Printf("Database connection failed: %s\n", err)
	} else {
		fmt.Println("Database connected successfully🚀")
	}

	databaseOpen, err := DB.DB()
	if err != nil {
		log.Println(err)
	}

	databaseOpen.SetConnMaxLifetime(time.Hour * 1)
	databaseOpen.SetMaxOpenConns(100)
	databaseOpen.SetMaxIdleConns(10)

	err = migrations.Init(DB)
	if err != nil {
		log.Fatal("Database migration not successful: ", err)
	}

	return nil
}
