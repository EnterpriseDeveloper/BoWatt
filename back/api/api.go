package api

import (
	"net/http"
	"strconv"
	"strings"

	apiDb "github.com/EnterpriseDeveloper/bowatt/db"
	"github.com/google/uuid"
	"github.com/labstack/echo/v5"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

func CreateImageHandler(database *gorm.DB) echo.HandlerFunc {
	return func(c *echo.Context) error {
		req := c.Request()
		fh, err := getFile(req, "file")
		if err != nil {
			return badRequest(c, err.Error())
		}

		url, err := apiDb.SaveUploadedFile(fh)
		if err != nil {
			return badRequest(c, err.Error())
		}

		img := &apiDb.Image{
			ID:   uuid.New(),
			URL:  url,
			Tags: pq.StringArray(strings.Split(c.FormValue("tags"), ",")),
		}

		if err := database.Create(img).Error; err != nil {
			return badRequest(c, "failed to save to database")
		}

		// Notify all connected websocket clients about the new post.
		go broadcastNewImage(*img)

		return c.JSON(http.StatusOK, map[string]any{
			"ok": true,
		})
	}
}

func GetPostsHandler(database *gorm.DB) echo.HandlerFunc {
	return func(c *echo.Context) error {
		// default values
		page := 1
		limit := 9

		if p := c.QueryParam("page"); p != "" {
			if parsed, err := strconv.Atoi(p); err == nil && parsed > 0 {
				page = parsed
			}
		}
		if l := c.QueryParam("limit"); l != "" {
			if parsed, err := strconv.Atoi(l); err == nil && parsed > 0 {
				limit = parsed
			}
		}

		offset := (page - 1) * limit

		posts := []apiDb.Image{}
		if err := database.
			Order("created_at DESC").
			Limit(limit).
			Offset(offset).
			Find(&posts).
			Error; err != nil {
			return badRequest(c, "failed to get posts")
		}
		return c.JSON(http.StatusOK, posts)
	}
}
