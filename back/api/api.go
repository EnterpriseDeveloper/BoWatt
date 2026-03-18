package api

import (
	"net/http"
	"strings"

	apiDb "github.com/EnterpriseDeveloper/bowatt/db"
	"github.com/google/uuid"
	"github.com/labstack/echo/v5"
	"github.com/lib/pq"
)

func CreateImageHandler(c *echo.Context) error {
	req := c.Request()
	fh, err := getFile(req, "file")
	if err != nil {
		return badRequest(c, err.Error())
	}

	url, err := apiDb.SaveUploadedFile(fh)
	if err != nil {
		return badRequest(c, err.Error())
	}

	database, err := apiDb.ConnectDB()
	if err != nil {
		return badRequest(c, "failed to connect to database")
	}

	img := &apiDb.Image{
		ID:   uuid.New(),
		URL:  url,
		Tags: pq.StringArray(strings.Split(c.FormValue("tags"), ",")),
	}

	if err := database.Create(img).Error; err != nil {
		return badRequest(c, "failed to save to database")
	}

	return c.JSON(http.StatusOK, map[string]any{
		"ok": true,
	})
}

func GetPostsHandler(c *echo.Context) error {
	database, err := apiDb.ConnectDB()
	if err != nil {
		return badRequest(c, "failed to connect to database")
	}

	posts := []apiDb.Image{}
	// TODO: add pagination
	if err := database.Order("created_at DESC").Find(&posts).Error; err != nil {
		return badRequest(c, "failed to get posts")
	}
	return c.JSON(http.StatusOK, posts)
}
