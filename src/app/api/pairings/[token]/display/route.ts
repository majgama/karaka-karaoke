import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hashToken } from "@/lib/crypto";
import { errorResponse } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const displayToken = request.cookies.get("karaka_display")?.value;
    if (!displayToken) {
      return NextResponse.json({ error: "Sessão do telão necessária." }, { status: 401 });
    }
    const pairing = await prisma.pairingSession.findFirst({
      where: {
        tokenHash: hashToken(token),
        displaySession: { tokenHash: hashToken(displayToken) },
      },
      include: { displaySession: true },
    });
    if (!pairing) {
      return NextResponse.json({ error: "Pareamento não encontrado." }, { status: 404 });
    }
    return NextResponse.json({
      status: pairing.status,
      eventId: pairing.displaySession.eventId,
      expiresAt: pairing.expiresAt,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
