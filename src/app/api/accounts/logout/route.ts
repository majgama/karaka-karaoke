import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hashToken } from "@/lib/crypto";
import { errorResponse } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("karaka_account")?.value;
    if (token) {
      await prisma.authSession.updateMany({
        where: { tokenHash: hashToken(token), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    const response = NextResponse.json({ loggedOut: true });
    response.cookies.delete("karaka_account");
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
