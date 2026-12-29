import { NextResponse } from "next/server";
import { claimPairing } from "@/domain/pairing";
import { errorResponse } from "@/lib/errors";
import { cookieOptions } from "@/lib/http";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const { organizerSession, organizerToken } = await claimPairing(token);
    const response = NextResponse.json(
      { pairingId: organizerSession.pairingId },
      { status: 201 },
    );
    response.cookies.set("karaka_organizer", organizerToken, {
      ...cookieOptions,
      expires: organizerSession.expiresAt,
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
