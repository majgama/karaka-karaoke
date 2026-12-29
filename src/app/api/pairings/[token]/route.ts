import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/errors";
import { readPairing } from "@/domain/pairing";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const pairing = await readPairing(token);
    return NextResponse.json({
      pairingId: pairing.id,
      expiresAt: pairing.expiresAt,
      status: pairing.status,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
