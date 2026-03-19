package db

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Image struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	Title     string
	URL       string
	Tags      pq.StringArray `gorm:"type:text[]"`
	CreatedAt time.Time
}
