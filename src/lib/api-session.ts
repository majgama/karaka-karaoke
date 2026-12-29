import type { NextRequest } from "next/server";
import { hashToken } from "@/lib/crypto";
import { HttpError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { EventSessionScope } from "@/domain/authorization";

export async function readEventSession(
  request: NextRequest,
  eventId: string,
): Promise<EventSessionScope | null> {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const organizerToken = request.cookies.get("karaka_organizer")?.value;
  const displayToken = request.cookies.get("karaka_display")?.value;
  const participantToken =
    bearer ?? request.cookies.get("karaka_participant")?.value;
  const now = new Date();

  if (organizerToken) {
    const organizer = await prisma.organizerSession.findFirst({
      where: {
        tokenHash: hashToken(organizerToken),
        eventId,
        expiresAt: { gt: now },
        revokedAt: null,
      },
    });
    if (organizer) return { role: "ORGANIZER", eventId };
  }

  if (displayToken) {
    const display = await prisma.displaySession.findFirst({
      where: { tokenHash: hashToken(displayToken), eventId, revokedAt: null },
    });
    if (display) return { role: "DISPLAY", eventId };
  }

  if (participantToken) {
    const participant = await prisma.participantSession.findFirst({
      where: {
        tokenHash: hashToken(participantToken),
        expiresAt: { gt: now },
        revokedAt: null,
        participant: { eventId },
      },
      include: { participant: true },
    });
    if (participant) {
      return {
        role: "PARTICIPANT",
        eventId,
        participantId: participant.participantId,
      };
    }
  }

  return null;
}

export async function requireAccountSession(token: string | undefined) {
  if (!token) {
    throw new HttpError(401, "Autenticação necessária.", "ACCOUNT_UNAUTHORIZED");
  }
  const session = await prisma.authSession.findFirst({
    where: {
      tokenHash: hashToken(token),
      expiresAt: { gt: new Date() },
      revokedAt: null,
    },
    include: { user: true },
  });
  if (!session) {
    throw new HttpError(401, "Sessão inválida ou expirada.", "ACCOUNT_UNAUTHORIZED");
  }
  return session;
}
