import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { env } from "@/lib/config";
import { cookieOptions } from "@/lib/http";
import { errorResponse } from "@/lib/errors";
import { startPairing } from "@/domain/pairing";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const { pairing, pairingToken, displayToken } = await startPairing();
    const pairingUrl = `${env.APP_URL}/parear/${pairingToken}`;
    const qrDataUrl = await QRCode.toDataURL(pairingUrl, {
      width: 420,
      margin: 1,
      color: { dark: "#071B33", light: "#F6F7FF" },
    });
    const response = NextResponse.json({
      pairingId: pairing.id,
      pairingToken,
      pairingUrl,
      qrDataUrl,
      expiresAt: pairing.expiresAt,
    });
    response.cookies.set("karaka_display", displayToken, {
      ...cookieOptions,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
