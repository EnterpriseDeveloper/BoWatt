package api

import (
	"errors"
	"mime/multipart"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/labstack/echo/v5"
)

const maxFileSize = 5 * 1024 * 1024 // 5MB

func UploadValidationMiddleware() echo.MiddlewareFunc {

	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			req := c.Request()

			if err := req.ParseMultipartForm(maxFileSize); err != nil {
				return badRequest(c, "Invalid multipart form")
			}

			fh, err := getFile(req, "file")
			if err != nil {
				return badRequest(c, err.Error())
			}

			if err := validateFile(fh, maxFileSize); err != nil {
				return badRequest(c, err.Error())
			}

			if err := validateTags(c.FormValue("tags")); err != nil {
				return badRequest(c, err.Error())
			}

			if err := validateTitle(c.FormValue("title")); err != nil {
				return badRequest(c, err.Error())
			}

			return next(c)
		}
	}
}

func badRequest(c *echo.Context, msg string) error {
	return c.JSON(http.StatusBadRequest, map[string]string{
		"error": msg,
	})
}

func getFile(req *http.Request, field string) (*multipart.FileHeader, error) {
	if req.MultipartForm == nil || req.MultipartForm.File == nil {
		return nil, errors.New("missing multipart form data")
	}

	files := req.MultipartForm.File[field]
	if len(files) == 0 {
		return nil, errors.New("file is required")
	}

	return files[0], nil
}

func validateFile(fh *multipart.FileHeader, maxBytes int64) error {
	if fh.Size == 0 {
		return errors.New("file is empty")
	}

	if fh.Size > maxBytes {
		return errors.New("file too large (max " + strconv.Itoa(maxFileSize/1024/1024) + "MB)")
	}

	ext := strings.ToLower(filepath.Ext(fh.Filename))
	if ext != ".png" && ext != ".jpg" && ext != ".jpeg" {
		return errors.New("only png, jpg, jpeg allowed")
	}

	return nil
}

func validateTags(tags string) error {
	if strings.TrimSpace(tags) == "" {
		return errors.New("tags are required")
	}
	return nil
}

func validateTitle(title string) error {
	if strings.TrimSpace(title) == "" {
		return errors.New("title is required")
	}
	return nil
}
