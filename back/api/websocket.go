package api

import (
	"sync"

	apiDb "github.com/EnterpriseDeveloper/bowatt/db"
	"github.com/labstack/echo/v5"
	"golang.org/x/net/websocket"
)

var (
	clients   = make(map[*websocket.Conn]bool)
	clientsMu sync.RWMutex
)

func addClient(ws *websocket.Conn) {
	clientsMu.Lock()
	defer clientsMu.Unlock()
	clients[ws] = true
}

func removeClient(ws *websocket.Conn) {
	clientsMu.Lock()
	defer clientsMu.Unlock()
	delete(clients, ws)
}

func broadcastNewImage(img apiDb.Image) {
	payload := map[string]any{
		"type": "new_image",
		"data": img,
	}

	clientsMu.RLock()
	list := make([]*websocket.Conn, 0, len(clients))
	for ws := range clients {
		list = append(list, ws)
	}
	clientsMu.RUnlock()

	for _, ws := range list {
		if err := websocket.JSON.Send(ws, payload); err != nil {
			removeClient(ws)
			_ = ws.Close()
		}
	}
}

// WsHandler godoc
// @Summary WebSocket endpoint
// @Description WebSocket endpoint for real-time updates
// @Tags system
// @Router /ws [get]
func WsHandler(c *echo.Context) error {
	websocket.Handler(func(ws *websocket.Conn) {
		defer removeClient(ws)
		addClient(ws)

		for {
			var msg string
			if err := websocket.Message.Receive(ws, &msg); err != nil {
				return
			}
		}
	}).ServeHTTP(c.Response(), c.Request())

	return nil
}
