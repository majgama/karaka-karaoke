"use client";

import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";

export type EventSnapshot = {
  id: string;
  code: string;
  name: string;
  state: string;
  revision: number;
  publicQrDataUrl?: string;
  settings: {
    queueMode: "ROUND_ROBIN" | "FIFO";
    votingMode: "SCORE" | "REACTIONS_ONLY";
  };
  participants: Array<{
    id: string;
    nickname: string;
    photoUrl: string | null;
    role: "ORGANIZER" | "PARTICIPANT";
  }>;
};

export function useEventSnapshot(eventId: string, sessionToken?: string) {
  const [snapshot, setSnapshot] = useState<EventSnapshot | null>(null);
  const [status, setStatus] = useState<"connecting" | "online" | "error">("connecting");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/events/${eventId}/snapshot`, {
      headers: sessionToken ? { Authorization: `Bearer ${sessionToken}` } : undefined,
      cache: "no-store",
    });
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.error?.message ?? "Não foi possível carregar o evento.");
    }
    setSnapshot(body);
  }, [eventId, sessionToken]);

  useEffect(() => {
    let mounted = true;
    const initialRefresh = window.setTimeout(() => {
      void refresh().then(() => {
        if (mounted) {
          setStatus("online");
          setError(null);
        }
      })
      .catch((caught: unknown) => {
        if (mounted) {
          setStatus("error");
          setError(caught instanceof Error ? caught.message : "Erro de conexão.");
        }
      });
    }, 0);

    const socket = io({
      path: "/realtime",
      transports: ["websocket", "polling"],
      withCredentials: true,
      auth: { eventId, sessionToken },
      reconnection: true,
    });
    socket.on("connect", () => {
      setStatus("online");
      setError(null);
      void refresh().catch(() => undefined);
    });
    socket.on("disconnect", () => setStatus("connecting"));
    socket.on("connect_error", () => setStatus("connecting"));
    socket.on("event:updated", () => void refresh().catch(() => setStatus("connecting")));

    const fallback = window.setInterval(() => {
      void refresh().catch(() => setStatus("connecting"));
    }, 15_000);

    return () => {
      mounted = false;
      window.clearTimeout(initialRefresh);
      window.clearInterval(fallback);
      socket.close();
    };
  }, [eventId, refresh, sessionToken]);

  return { snapshot, status, error, refresh };
}
