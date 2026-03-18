FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -o server .

FROM alpine:3.20

WORKDIR /app

RUN apk add --no-cache curl

COPY .env .env

RUN adduser -D appuser

RUN mkdir -p uploads && chown -R appuser:appuser uploads

COPY --from=builder /app/server /app/server

USER appuser

EXPOSE 8080

CMD ["./server"]

