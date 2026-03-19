package main

import (
	"os"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	echoSwagger "github.com/swaggo/echo-swagger/v2"

	"log"

	api "github.com/EnterpriseDeveloper/bowatt/api"
	"github.com/EnterpriseDeveloper/bowatt/db"
	_ "github.com/EnterpriseDeveloper/bowatt/docs"
	"github.com/joho/godotenv"
)

// @title Bowatt API
// @version 1.0
// @description API for the Bowatt project
// @termsOfService http://swagger.io/terms/
// @contact.name API Support
// @contact.url http://www.swagger.io/support
// @contact.email support@swagger.io
// @license.name Apache 2.0
// @license.url http://www.apache.org/licenses/LICENSE-2.0.html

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

	e.GET("/swagger/*", echoSwagger.WrapHandler)
	e.Static("/uploads", "./uploads")
	e.GET("/ws", api.WsHandler)

	e.GET("/ping", api.PingHandler)

	e.POST("/uploads", api.CreateImageHandler(database), api.UploadValidationMiddleware())
	e.GET("/posts", api.GetPostsHandler(database))

	port := os.Getenv("PORT")
	e.Logger.Error("failed to start server", "error", e.Start(":"+port))
}
