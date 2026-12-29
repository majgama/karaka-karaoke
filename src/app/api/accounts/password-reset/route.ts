import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { requestPasswordReset } from "@/domain/account";
import { errorResponse } from "@/lib/errors";
import { z } from "zod";

export async function POST(request: NextRequest) {
  try {
    const { email } = z
      .object({ email: z.email().transform((value) => value.toLowerCase()) })
      .parse(await request.json());
    const result = await requestPasswordReset(email);
    return NextResponse.json({
      accepted: true,
      demoResetToken:
        process.env.NODE_ENV !== "production" ? result.demoResetToken : undefined,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
