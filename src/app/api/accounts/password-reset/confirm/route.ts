import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { resetPassword } from "@/domain/account";
import { errorResponse } from "@/lib/errors";
import { z } from "zod";

export async function POST(request: NextRequest) {
  try {
    const input = z
      .object({
        token: z.string().min(20),
        password: z.string().min(12).max(128),
      })
      .parse(await request.json());
    await resetPassword(input.token, input.password);
    return NextResponse.json({ reset: true });
  } catch (error) {
    return errorResponse(error);
  }
}
