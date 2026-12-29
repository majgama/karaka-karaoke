import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { joinEventByCode, reconnectParticipant } from "@/domain/event";
import { errorResponse, HttpError } from "@/lib/errors";
import { cookieOptions, readCookie } from "@/lib/http";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id: code } = await context.params;
    const previousToken = readCookie(request, "karaka_participant");
    if (previousToken) {
      try {
        const participant = await reconnectParticipant(code, previousToken);
        return NextResponse.json({
          eventId: participant.eventId,
          participantId: participant.id,
          reconnected: true,
          sessionToken: previousToken,
        });
      } catch (error) {
        // A sessão pode pertencer a outro evento; a entrada cria uma identidade isolada.
        if (!(error instanceof HttpError) || error.status !== 401) throw error;
      }
    }

    const result = await joinEventByCode(code, await request.json());
    const response = NextResponse.json(
      {
        eventId: result.event.id,
        participantId: result.participant.id,
        sessionToken: result.sessionToken,
        reconnected: false,
      },
      { status: 201 },
    );
    response.cookies.set("karaka_participant", result.sessionToken, {
      ...cookieOptions,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
