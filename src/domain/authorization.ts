import { HttpError } from "@/lib/errors";

export type EventSessionScope =
  | { role: "ORGANIZER"; eventId: string }
  | { role: "PARTICIPANT"; eventId: string; participantId: string }
  | { role: "DISPLAY"; eventId: string };

export function requireEventScope(
  scope: EventSessionScope | null,
  eventId: string,
  allowed: EventSessionScope["role"][],
): asserts scope is EventSessionScope {
  if (!scope || scope.eventId !== eventId || !allowed.includes(scope.role)) {
    throw new HttpError(403, "Ação não permitida para esta sessão.", "FORBIDDEN");
  }
}
