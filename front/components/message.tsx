"use client";

import { NewImageData } from "@/sturctures/structures";
import { useEffect, useRef, useState } from "react";

type MessageProps = {
  onNewImage?: (data: NewImageData) => void;
};

export function Message({ onNewImage }: MessageProps) {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL as string | undefined;
  const [status, setStatus] = useState("connecting");
  const [lastEvent, setLastEvent] = useState<{
    type: string;
    data?: NewImageData;
  } | null>(null);

  const onNewImageRef = useRef<MessageProps["onNewImage"]>(onNewImage);

  useEffect(() => {
    onNewImageRef.current = onNewImage;
  }, [onNewImage]);

  useEffect(() => {
    if (!backendUrl) return;

    const wsUrl = backendUrl.replace(/^http/, "ws") + "/ws";
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setStatus("open");
    };

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setLastEvent(parsed);

        if (parsed.type === "new_image") {
          onNewImageRef.current?.(parsed.data);
        }
      } catch {
        setLastEvent({ type: "unknown", data: event.data });
      }
    };

    ws.onclose = () => {
      setStatus("closed");
    };

    return () => {
      ws.close();
    };
  }, [backendUrl]);

  return (
    <div className="rounded border p-4 mb-15">
      <h1 className="mb-2 text-lg font-semibold">Messages</h1>
      <p className="mb-3 text-sm text-gray-600">Status: {status}</p>

      {lastEvent?.type === "new_image" ? (
        <div className="text-sm">
          <p className="font-medium">New image received</p>
          {lastEvent.data?.Title ? (
            <p className="mt-1 break-all text-xs text-gray-500">
              Title:{lastEvent.data?.Title}
            </p>
          ) : null}
          {lastEvent.data?.URL ? (
            <p className="mt-1 break-all text-xs text-gray-500">
              URL:{lastEvent.data?.URL}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
