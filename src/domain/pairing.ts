import { PairingStatus } from "@prisma/client";
import { createToken, hashToken } from "@/lib/crypto";
import { env } from "@/lib/config";
import { HttpError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function startPairing() {
  const pairingToken = createToken();
  const displayToken = createToken();
  const expiresAt = new Date(
    Date.now() + env.PAIRING_TOKEN_TTL_MINUTES * 60 * 1000,
  );

  const pairing = await prisma.pairingSession.create({
    data: {
      tokenHash: hashToken(pairingToken),
      expiresAt,
      displaySession: {
        create: { tokenHash: hashToken(displayToken) },
      },
    },
    include: { displaySession: true },
  });

  return { pairing, pairingToken, displayToken };
}

export async function readPairing(token: string) {
  const pairing = await prisma.pairingSession.findUnique({
    where: { tokenHash: hashToken(token) },
  });

  if (!pairing || pairing.status !== PairingStatus.PENDING) {
    throw new HttpError(410, "Este QR de pareamento não está mais disponível.", "PAIRING_UNAVAILABLE");
  }

  if (pairing.expiresAt <= new Date()) {
    await prisma.pairingSession.update({
      where: { id: pairing.id },
      data: { status: PairingStatus.EXPIRED },
    });
    throw new HttpError(410, "Este QR de pareamento expirou.", "PAIRING_EXPIRED");
  }

  return pairing;
}

export async function claimPairing(token: string) {
  const tokenHash = hashToken(token);
  const organizerToken = createToken();
  const organizerExpiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const pairing = await tx.pairingSession.findUnique({
      where: { tokenHash },
    });

    if (
      !pairing ||
      pairing.status !== PairingStatus.PENDING ||
      pairing.expiresAt <= now
    ) {
      throw new HttpError(409, "Este QR já foi usado ou expirou.", "PAIRING_CLAIMED");
    }

    const claimed = await tx.pairingSession.updateMany({
      where: {
        id: pairing.id,
        status: PairingStatus.PENDING,
        expiresAt: { gt: now },
      },
      data: { status: PairingStatus.CLAIMED, claimedAt: now },
    });

    if (claimed.count !== 1) {
      throw new HttpError(409, "Este QR já foi reivindicado.", "PAIRING_CLAIMED");
    }

    const organizerSession = await tx.organizerSession.create({
      data: {
        pairingId: pairing.id,
        tokenHash: hashToken(organizerToken),
        expiresAt: organizerExpiresAt,
      },
    });

    return { organizerSession, organizerToken };
  });
}
