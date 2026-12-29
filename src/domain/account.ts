import { TokenPurpose, UserStatus } from "@prisma/client";
import argon2 from "argon2";
import { createToken, hashToken } from "@/lib/crypto";
import { env } from "@/lib/config";
import { HttpError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function createAccount(input: {
  displayName: string;
  email: string;
  password: string;
}) {
  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });
  const verificationToken = createToken();
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        displayName: input.displayName,
        email: input.email,
        passwordHash,
        status: UserStatus.PENDING,
      },
    });
    await tx.accountToken.create({
      data: {
        userId: created.id,
        purpose: TokenPurpose.EMAIL_VERIFICATION,
        tokenHash: hashToken(verificationToken),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    await tx.usageEvent.create({
      data: { type: "ACCOUNT_CREATED", sourceId: created.id },
    });
    return created;
  });

  return { user, demoVerificationToken: verificationToken };
}

export async function loginAccount(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  const validPassword = user
    ? await argon2.verify(user.passwordHash, password)
    : await argon2.hash(password, { type: argon2.argon2id }).then(() => false);
  if (!user || !validPassword || user.status === UserStatus.INACTIVE) {
    throw new HttpError(401, "Credenciais inválidas.", "INVALID_CREDENTIALS");
  }

  const sessionToken = createToken();
  const expiresAt = new Date(
    Date.now() + env.ACCOUNT_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  await prisma.authSession.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(sessionToken),
      expiresAt,
    },
  });
  return { user, sessionToken, expiresAt };
}

export async function verifyEmail(token: string) {
  const record = await prisma.accountToken.findFirst({
    where: {
      tokenHash: hashToken(token),
      purpose: TokenPurpose.EMAIL_VERIFICATION,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
  if (!record) {
    throw new HttpError(400, "Token inválido ou expirado.", "INVALID_TOKEN");
  }

  await prisma.$transaction(async (tx) => {
    const consumed = await tx.accountToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (consumed.count !== 1) {
      throw new HttpError(409, "Este token já foi utilizado.", "TOKEN_USED");
    }
    await tx.user.update({
      where: { id: record.userId },
      data: { status: UserStatus.ACTIVE, verifiedAt: new Date() },
    });
    await tx.usageEvent.create({
      data: { type: "ACCOUNT_VERIFIED", sourceId: record.userId },
    });
  });
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return { demoResetToken: null };

  const token = createToken();
  await prisma.accountToken.create({
    data: {
      userId: user.id,
      purpose: TokenPurpose.PASSWORD_RESET,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  return { demoResetToken: token };
}

export async function resetPassword(token: string, password: string) {
  const record = await prisma.accountToken.findFirst({
    where: {
      tokenHash: hashToken(token),
      purpose: TokenPurpose.PASSWORD_RESET,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
  if (!record) {
    throw new HttpError(400, "Token inválido ou expirado.", "INVALID_TOKEN");
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  await prisma.$transaction(async (tx) => {
    const consumed = await tx.accountToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (consumed.count !== 1) {
      throw new HttpError(409, "Este token já foi utilizado.", "TOKEN_USED");
    }
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    await tx.authSession.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });
}
