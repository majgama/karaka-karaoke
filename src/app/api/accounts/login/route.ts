import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { loginAccount } from "@/domain/account";
import { errorResponse } from "@/lib/errors";
import { cookieOptions } from "@/lib/http";
import { z } from "zod";

const schema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const { email, password } = schema.parse(await request.json());
    const session = await loginAccount(email, password);
    const response = NextResponse.json({
      user: {
        id: session.user.id,
        displayName: session.user.displayName,
        email: session.user.email,
        status: session.user.status,
      },
    });
    response.cookies.set("karaka_account", session.sessionToken, {
      ...cookieOptions,
      expires: session.expiresAt,
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
