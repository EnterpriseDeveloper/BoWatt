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

// CreateImageHandler godoc
// @Summary Create image
// @Description Create a new image/post
// @Tags images
// @Accept multipart/form-data
// @Produce json
// @Param file formData file true "Image file"
// @Param tags formData string true "Comma-separated tags"
// @Success 200 {object} map[string]interface{}
// @Router /uploads [post]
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
			ID:    uuid.New(),
			Title: strings.TrimSpace(c.FormValue("title")),
			URL:   url,
			Tags:  pq.StringArray(strings.Split(c.FormValue("tags"), ",")),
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

// GetPostsHandler godoc
// @Summary Get posts
// @Description Get images/posts with pagination
// @Tags images
// @Produce json
// @Param page query int false "Page number (1-based)"
// @Param limit query int false "Page size"
// @Param tag query string false "Filter: any tag contains this substring (case-insensitive)"
// @Success 200 {array} db.Image
// @Router /posts [get]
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

		tagFilter := strings.TrimSpace(c.QueryParam("tag"))
		q := database.Model(&apiDb.Image{}).Order("created_at DESC")
		if tagFilter != "" {
			like := "%" + tagFilter + "%"
			q = q.Where("EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t::text ILIKE ?)", like)
		}

		posts := []apiDb.Image{}
		if err := q.Limit(limit).Offset(offset).Find(&posts).Error; err != nil {
			return badRequest(c, "failed to get posts")
		}
		return c.JSON(http.StatusOK, posts)
	}
}

// @Summary Health check
// @Description Check if server is alive
// @Tags system
// @Success 200 {string} string "true"
// @Router /ping [get]
func PingHandler(c *echo.Context) error {
	return c.String(http.StatusOK, "true")
}
