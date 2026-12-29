import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { verifyEmail } from "@/domain/account";
import { errorResponse } from "@/lib/errors";
import { z } from "zod";

export async function POST(request: NextRequest) {
  try {
    const { token } = z.object({ token: z.string().min(20) }).parse(await request.json());
    await verifyEmail(token);
    return NextResponse.json({ verified: true });
  } catch (error) {
    return errorResponse(error);
  }
}
