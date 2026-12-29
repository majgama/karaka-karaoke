import { describe, expect, it } from "vitest";
import { eventSettingsSchema } from "@/domain/validation";

describe("eventSettingsSchema", () => {
  it("usa rodízio como fila padrão", () => {
    const parsed = eventSettingsSchema.parse({
      eventName: "Karaokê da família",
      organizerName: "Ana",
      termsAccepted: true,
    });
    expect(parsed.queueMode).toBe("ROUND_ROBIN");
  });

  it("exige aceite explícito dos termos em demonstração", () => {
    expect(() =>
      eventSettingsSchema.parse({
        eventName: "Evento",
        organizerName: "Ana",
        termsAccepted: false,
      }),
    ).toThrow();
  });
});
