import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createAccount } from "@/domain/account";
import { accountSchema } from "@/domain/validation";
import { errorResponse } from "@/lib/errors";
import { featureFlags } from "@/lib/config";

export async function POST(request: NextRequest) {
  try {
    if (!featureFlags.accountUi) {
      return NextResponse.json(
        { error: { code: "FEATURE_DISABLED", message: "Área de contas desativada." } },
        { status: 404 },
      );
    }
    const input = accountSchema.parse(await request.json());
    const { user, demoVerificationToken } = await createAccount(input);
    return NextResponse.json(
      {
        user: {
          id: user.id,
          displayName: user.displayName,
          email: user.email,
          status: user.status,
        },
        demoVerificationToken:
          process.env.NODE_ENV !== "production" ? demoVerificationToken : undefined,
      },
      { status: 201 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
