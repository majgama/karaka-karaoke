import { PairingStatus, Prisma } from "@prisma/client";
import { createPublicCode, createToken, hashToken } from "@/lib/crypto";
import { HttpError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { eventSettingsSchema, joinEventSchema } from "@/domain/validation";
import { publishEventUpdate } from "@/server/realtime";
import type { z } from "zod";

export type OpenEventInput = z.infer<typeof eventSettingsSchema>;

async function requireOrganizer(token: string) {
  const session = await prisma.organizerSession.findFirst({
    where: {
      tokenHash: hashToken(token),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: { event: true },
  });

  if (!session) {
    throw new HttpError(401, "A sessão do organizador expirou.", "ORGANIZER_UNAUTHORIZED");
  }

  return session;
}

export async function openEvent(organizerToken: string, input: OpenEventInput) {
  const settings = eventSettingsSchema.parse(input);
  const organizer = await requireOrganizer(organizerToken);

  if (organizer.eventId) {
    return prisma.event.findUniqueOrThrow({
      where: { id: organizer.eventId },
      include: eventIncludes,
    });
  }
  if (!organizer.pairingId) {
    throw new HttpError(409, "Sessão sem pareamento válido.", "PAIRING_REQUIRED");
  }

  const event = await prisma.$transaction(async (tx) => {
    const pairing = await tx.pairingSession.findUnique({
      where: { id: organizer.pairingId! },
      include: { displaySession: true },
    });

    if (!pairing || pairing.status !== PairingStatus.CLAIMED) {
      throw new HttpError(409, "O pareamento não pode mais abrir um evento.", "PAIRING_UNAVAILABLE");
    }

    const consumed = await tx.pairingSession.updateMany({
      where: {
        id: pairing.id,
        status: PairingStatus.CLAIMED,
        consumedAt: null,
      },
      data: { status: PairingStatus.CONSUMED, consumedAt: new Date() },
    });
    if (consumed.count !== 1) {
      throw new HttpError(409, "Este evento já foi aberto.", "EVENT_ALREADY_OPEN");
    }

    const created = await tx.event.create({
      data: {
        code: createPublicCode(),
        name: settings.eventName,
        settings: {
          create: {
            queueMode: settings.queueMode,
            votingMode: settings.votingMode,
            termsAccepted: settings.termsAccepted,
          },
        },
        participants: {
          create: {
            nickname: settings.organizerName,
            role: "ORGANIZER",
          },
        },
        usageEvents: {
          create: {
            type: "EVENT_CREATED",
            sourceId: pairing.id,
            metadata: { anonymousOwner: true },
          },
        },
      },
      include: eventIncludes,
    });

    await tx.organizerSession.update({
      where: { id: organizer.id },
      data: { eventId: created.id },
    });
    await tx.displaySession.update({
      where: { id: pairing.displaySessionId },
      data: { eventId: created.id },
    });
    await tx.auditLog.create({
      data: {
        eventId: created.id,
        actorId: organizer.id,
        action: "EVENT_OPENED",
        sourceId: pairing.id,
      },
    });

    return created;
  });

  publishEventUpdate(event.id, event.revision);
  return event;
}

const eventIncludes = Prisma.validator<Prisma.EventInclude>()({
  settings: true,
  participants: true,
});

export async function joinEventByCode(code: string, rawInput: unknown) {
  const input = joinEventSchema.parse(rawInput);
  const now = new Date();
  const token = createToken();
  const event = await prisma.event.findUnique({
    where: { code: code.toUpperCase().trim() },
    include: { settings: true },
  });

  if (!event || event.state === "FINISHED") {
    throw new HttpError(404, "Evento não encontrado ou encerrado.", "EVENT_NOT_FOUND");
  }
  if (!event.settings?.acceptNewEntries) {
    throw new HttpError(403, "Este evento não está aceitando novas entradas.", "EVENT_CLOSED");
  }

  const participant = await prisma.$transaction(async (tx) => {
    const created = await tx.participant.create({
      data: {
        eventId: event.id,
        nickname: input.nickname,
        role: "PARTICIPANT",
        session: {
          create: {
            tokenHash: hashToken(token),
            expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      },
    });
    await tx.usageEvent.create({
      data: {
        eventId: event.id,
        type: "PARTICIPANT_JOINED",
        sourceId: created.id,
      },
    });
    await tx.event.update({
      where: { id: event.id },
      data: { revision: { increment: 1 } },
    });
    return created;
  });

  const revision = await prisma.event.findUniqueOrThrow({
    where: { id: event.id },
    select: { revision: true },
  });
  publishEventUpdate(event.id, revision.revision);

  return { event, participant, sessionToken: token };
}

export async function reconnectParticipant(code: string, token: string) {
  const participant = await prisma.participant.findFirst({
    where: {
      event: { code: code.toUpperCase().trim() },
      session: {
        tokenHash: hashToken(token),
        expiresAt: { gt: new Date() },
        revokedAt: null,
      },
    },
    include: { event: true },
  });

  if (!participant) {
    throw new HttpError(401, "Sessão de participante inválida.", "PARTICIPANT_UNAUTHORIZED");
  }

  return participant;
}

export async function eventSnapshot(eventId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: eventIncludes,
  });
  if (!event) {
    throw new HttpError(404, "Evento não encontrado.", "EVENT_NOT_FOUND");
  }

  return {
    id: event.id,
    code: event.code,
    name: event.name,
    state: event.state,
    revision: event.revision,
    settings: event.settings,
    participants: event.participants.map(({ id, nickname, photoUrl, role }) => ({
      id,
      nickname,
      photoUrl,
      role,
    })),
  };
}
