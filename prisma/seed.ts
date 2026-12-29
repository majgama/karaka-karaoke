import { PrismaClient, QueueMode, UserStatus, VotingMode } from "@prisma/client";
import argon2 from "argon2";
import { hashToken } from "../src/lib/crypto";

const prisma = new PrismaClient();

async function main() {
  const freePlan = await prisma.plan.upsert({
    where: { code: "FREE" },
    update: {},
    create: {
      code: "FREE",
      name: "KARAKA Gratuito",
      active: true,
      versions: {
        create: {
          version: 1,
          priceCents: 0,
          currency: "BRL",
          interval: null,
          benefits: { events: true, subscriptionsDisabled: true },
          active: true,
        },
      },
    },
  });

  await prisma.plan.upsert({
    where: { code: "PRO" },
    update: {},
    create: {
      code: "PRO",
      name: "Karaka Pro",
      active: false,
      versions: {
        create: {
          version: 1,
          priceCents: 1990,
          currency: "BRL",
          interval: "MONTH",
          benefits: { futureOnly: true },
          active: false,
        },
      },
    },
  });

  const demoPasswordHash = await argon2.hash("KarakaDemo#2026", {
    type: argon2.argon2id,
  });
  await prisma.user.upsert({
    where: { email: "demo@karaka.local" },
    update: {},
    create: {
      email: "demo@karaka.local",
      displayName: "Conta de demonstração",
      passwordHash: demoPasswordHash,
      status: UserStatus.ACTIVE,
      verifiedAt: new Date(),
    },
  });

  const demoEvent = await prisma.event.upsert({
    where: { code: "DEMO26" },
    update: {},
    create: {
      code: "DEMO26",
      name: "Evento de demonstração",
      state: "LOBBY",
      settings: {
        create: {
          queueMode: QueueMode.ROUND_ROBIN,
          votingMode: VotingMode.SCORE,
          termsAccepted: true,
        },
      },
      participants: {
        create: [
          { nickname: "Ana", role: "ORGANIZER" },
          { nickname: "João", role: "PARTICIPANT" },
          { nickname: "Luna", role: "PARTICIPANT" },
        ],
      },
      usageEvents: {
        create: {
          type: "EVENT_CREATED",
          sourceId: "seed-demo-event",
          metadata: { seed: true },
        },
      },
      displays: {
        create: {
          tokenHash: hashToken("demo-display-token"),
        },
      },
    },
  });

  console.info({
    plans: [freePlan.code, "PRO"],
    demoEvent: { code: demoEvent.code, name: demoEvent.name },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
