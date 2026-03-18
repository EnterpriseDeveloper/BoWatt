package main

import (
	"net/http"
	"os"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"

	"log"

	api "github.com/EnterpriseDeveloper/bowatt/api"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("No .env file found")
	}

	e := echo.New()

	e.Use(middleware.RequestLogger())
	e.Use(middleware.Recover())

	e.Static("/", "../public")
	e.GET("/ws", api.WebsocketHandler)

	e.GET("/ping", func(c *echo.Context) error {
		return c.String(http.StatusOK, "true")
	})

	e.POST("/uploads", api.CreateImageHandler)

	port := os.Getenv("PORT")
	e.Logger.Error("failed to start server", "error", e.Start(":"+port))
}
