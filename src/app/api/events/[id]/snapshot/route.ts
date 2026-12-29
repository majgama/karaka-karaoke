import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { readEventSession } from "@/lib/api-session";
import { errorResponse } from "@/lib/errors";
import { eventSnapshot } from "@/domain/event";
import { env } from "@/lib/config";
import QRCode from "qrcode";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const session = await readEventSession(request, id);
    if (!session) {
      return NextResponse.json(
        { error: { code: "EVENT_UNAUTHORIZED", message: "Sessão do evento necessária." } },
        { status: 401 },
      );
    }
    const snapshot = await eventSnapshot(id);
    const publicQrDataUrl = await QRCode.toDataURL(
      `${env.APP_URL}/entrar/${snapshot.code}`,
      { width: 320, margin: 1 },
    );
    return NextResponse.json({ ...snapshot, publicQrDataUrl });
  } catch (error) {
    return errorResponse(error);
  }
}
