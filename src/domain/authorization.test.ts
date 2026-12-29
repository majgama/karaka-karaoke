import { describe, expect, it } from "vitest";
import { requireEventScope } from "@/domain/authorization";
import { HttpError } from "@/lib/errors";

describe("requireEventScope", () => {
  it("aceita sessão no papel e evento autorizados", () => {
    expect(() =>
      requireEventScope(
        { role: "ORGANIZER", eventId: "evento-1" },
        "evento-1",
        ["ORGANIZER"],
      ),
    ).not.toThrow();
  });

  it("rejeita privilégio de evento alheio", () => {
    expect(() =>
      requireEventScope(
        { role: "ORGANIZER", eventId: "evento-2" },
        "evento-1",
        ["ORGANIZER"],
      ),
    ).toThrowError(HttpError);
  });

  it("não permite convidado controlar como organizador", () => {
    expect(() =>
      requireEventScope(
        { role: "PARTICIPANT", eventId: "evento-1", participantId: "p1" },
        "evento-1",
        ["ORGANIZER", "DISPLAY"],
      ),
    ).toThrowError(HttpError);
  });
});
