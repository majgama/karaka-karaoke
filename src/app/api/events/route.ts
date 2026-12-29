import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { openEvent } from "@/domain/event";
import { errorResponse } from "@/lib/errors";
import { readCookie } from "@/lib/http";

export async function POST(request: NextRequest) {
  try {
    const organizerToken = readCookie(request, "karaka_organizer");
    if (!organizerToken) {
      return NextResponse.json(
        { error: { code: "ORGANIZER_UNAUTHORIZED", message: "Pareamento necessário." } },
        { status: 401 },
      );
    }
    const event = await openEvent(organizerToken, await request.json());
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
