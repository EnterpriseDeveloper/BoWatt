package db

import (
	"fmt"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"
)

const DefaultUploadDir = "uploads"

// TODO: add S3 Bucket for saving files
func SaveUploadedFile(fh *multipart.FileHeader) (string, error) {
	ext := strings.ToLower(filepath.Ext(fh.Filename))
	if ext == "" {
		return "", fmt.Errorf("missing file extension for %q", fh.Filename)
	}

	name := fmt.Sprintf("%s-%d%s", uuid.NewString(), time.Now().UnixNano(), ext)

	if err := os.MkdirAll(DefaultUploadDir, 0o755); err != nil {
		return "", fmt.Errorf("failed to create upload dir: %w", err)
	}

	src, err := fh.Open()
	if err != nil {
		return "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer src.Close()

	dstPath := filepath.Join(DefaultUploadDir, name)
	dst, err := os.Create(dstPath)
	if err != nil {
		return "", fmt.Errorf("failed to create file on disk: %w", err)
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		return "", fmt.Errorf("failed to write file on disk: %w", err)
	}

	url := "/" + DefaultUploadDir + "/" + name
	return url, nil
}
