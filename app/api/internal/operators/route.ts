import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { registerSchema } from "@/lib/validation/auth";

const isAuthorized = (request: Request): boolean => {
  const expected = Buffer.from(process.env.AUTH_INTERNAL_SECRET?.trim() ?? "");
  const provided = Buffer.from(request.headers.get("x-internal-secret") ?? "");
  return expected.length > 0 && expected.length === provided.length && timingSafeEqual(expected, provided);
};

/**
 * Server-to-server only. The Express API calls this to create the credential account
 * through Better Auth, so password hashing stays inside Better Auth.
 */
export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid operator details" },
      { status: 400 }
    );
  }

  try {
    const result = await auth.api.signUpEmail({ body: parsed.data });
    return NextResponse.json({ success: true, userId: result.user.id }, { status: 201 });
  } catch (error) {
    if (error instanceof APIError) {
      const message = error.message || "The operator account could not be created";
      return NextResponse.json({ success: false, message }, { status: /exist/i.test(message) ? 409 : 400 });
    }
    console.error("Operator provisioning failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ success: false, message: "Operator provisioning failed" }, { status: 500 });
  }
}
