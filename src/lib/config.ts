import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  APP_URL: z.string().url().default("http://localhost:3000"),
  ACCOUNT_SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),
  PAIRING_TOKEN_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  FEATURE_ACCOUNT_UI: z.enum(["true", "false"]).default("false"),
  FEATURE_SUBSCRIPTIONS: z.enum(["true", "false"]).default("false"),
  FEATURE_SUPPORT_PAYMENTS: z.enum(["true", "false"]).default("false"),
});

export const env = envSchema.parse(process.env);

export const featureFlags = {
  accountUi: env.FEATURE_ACCOUNT_UI === "true",
  subscriptions: env.FEATURE_SUBSCRIPTIONS === "true",
  supportPayments: env.FEATURE_SUPPORT_PAYMENTS === "true",
} as const;
