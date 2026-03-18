package main

import (
	"net/http"
	"os"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"

	"log"

	api "github.com/EnterpriseDeveloper/bowatt/api"
	"github.com/EnterpriseDeveloper/bowatt/db"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("No .env file found")
	}

	database, err := db.ConnectDB()
	if err != nil {
		log.Fatal("Database connection failed: ", err)
	}

	// This is not great practice, but it's a quick and dirty way to get the database up and running.
	if err := database.AutoMigrate(&db.Image{}); err != nil {
		log.Fatal("Database migration failed: ", err)
	} else {
		log.Println("Database migrated successfully")
	}

	e := echo.New()

	e.Use(middleware.RequestLogger())
	e.Use(middleware.Recover())

	// TODO: Not secure, should be limited to the frontend domain
	e.Use(
		middleware.CORSWithConfig(middleware.CORSConfig{
			AllowOrigins: []string{
				"*",
			},
			AllowHeaders: []string{
				"*",
			},
			AllowMethods: []string{
				"*",
			},
		}),
	)

	e.Static("/uploads", "./uploads")
	e.GET("/ws", api.WsHandler)

	e.GET("/ping", func(c *echo.Context) error {
		return c.String(http.StatusOK, "true")
	})

	e.POST("/uploads", api.CreateImageHandler(database), api.UploadValidationMiddleware())
	e.GET("/posts", api.GetPostsHandler(database))

	port := os.Getenv("PORT")
	e.Logger.Error("failed to start server", "error", e.Start(":"+port))
}
