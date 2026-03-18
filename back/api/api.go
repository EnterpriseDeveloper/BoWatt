package api

import (
	"net/http"

	"github.com/labstack/echo/v5"
)

func CreateImageHandler(c *echo.Context) error {
	return c.String(http.StatusOK, "true")
}
