import type { Server as HttpServer } from "node:http";
import type { PrismaClient } from "@prisma/client";
import { Server } from "socket.io";
import { hashToken } from "@/lib/crypto";

let io: Server | undefined;

export function attachRealtimeServer(httpServer: HttpServer, prisma: PrismaClient): Server {
  if (io) return io;

  io = new Server(httpServer, {
    path: "/realtime",
    cors: {
      origin: process.env.APP_URL ?? "http://localhost:3000",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const eventId = socket.handshake.auth.eventId;
      const suppliedToken = socket.handshake.auth.sessionToken;
      const cookieTokens = parseCookies(socket.handshake.headers.cookie ?? "");
      const tokens = [
        typeof suppliedToken === "string" ? suppliedToken : undefined,
        cookieTokens.karaka_participant,
        cookieTokens.karaka_organizer,
        cookieTokens.karaka_display,
      ].filter((token): token is string => Boolean(token));
      if (typeof eventId !== "string" || tokens.length === 0) {
        return next(new Error("Sessão realtime inválida."));
      }

      const now = new Date();
      let authorized = false;
      for (const token of tokens) {
        const tokenHash = hashToken(token);
        const [participantSession, organizerSession, displaySession] =
          await Promise.all([
            prisma.participantSession.findFirst({
            where: {
              tokenHash,
              expiresAt: { gt: now },
              revokedAt: null,
              participant: { eventId },
            },
          }),
            prisma.organizerSession.findFirst({
            where: {
              tokenHash,
              eventId,
              expiresAt: { gt: now },
              revokedAt: null,
            },
          }),
            prisma.displaySession.findFirst({
            where: { tokenHash, eventId, revokedAt: null },
          }),
          ]);

        if (participantSession || organizerSession || displaySession) {
          authorized = true;
          break;
        }
      }

      if (!authorized) {
        return next(new Error("Sessão realtime não autorizada."));
      }

      socket.data.eventId = eventId;
      next();
    } catch {
      next(new Error("Não foi possível autorizar a conexão."));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`event:${socket.data.eventId}`);
  });

  return io;
}

export function publishEventUpdate(eventId: string, revision: number): void {
  io?.to(`event:${eventId}`).emit("event:updated", { eventId, revision });
}

function parseCookies(header: string): Record<string, string> {
  return header.split(";").reduce<Record<string, string>>((cookies, part) => {
    const separator = part.indexOf("=");
    if (separator > 0) {
      cookies[part.slice(0, separator).trim()] = part.slice(separator + 1).trim();
    }
    return cookies;
  }, {});
}
