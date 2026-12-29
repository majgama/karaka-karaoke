import { z } from "zod";

export const nicknameSchema = z
  .string()
  .trim()
  .min(2, "Informe ao menos 2 caracteres.")
  .max(40, "Use no máximo 40 caracteres.");

export const eventSettingsSchema = z.object({
  eventName: z.string().trim().min(2).max(80),
  organizerName: nicknameSchema,
  queueMode: z.enum(["ROUND_ROBIN", "FIFO"]).default("ROUND_ROBIN"),
  votingMode: z.enum(["SCORE", "REACTIONS_ONLY"]).default("SCORE"),
  termsAccepted: z.literal(true),
});

export const joinEventSchema = z.object({
  nickname: nicknameSchema,
});

export const accountSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  email: z.email().trim().transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(12, "A senha deve ter ao menos 12 caracteres.")
    .max(128),
});
