import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_INPUT",
          message: "Verifique os dados informados.",
          fields: zodFieldErrors(error),
        },
      },
      { status: 400 },
    );
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  ) {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "O registro já existe." } },
      { status: 409 },
    );
  }

  console.error("Unhandled request error", error);
  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "Não foi possível concluir a operação." } },
    { status: 500 },
  );
}

function zodFieldErrors(error: ZodError): Record<string, string[]> {
  return error.issues.reduce<Record<string, string[]>>((fields, issue) => {
    const path = issue.path.join(".") || "body";
    fields[path] ??= [];
    fields[path].push(issue.message);
    return fields;
  }, {});
}
