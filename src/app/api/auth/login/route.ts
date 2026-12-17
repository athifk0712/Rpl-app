import { NextResponse, type NextRequest } from "next/server";
import { authenticate, createSession, LOGIN_FAILED } from "@/server/auth-service";
import { setSessionCookie } from "@/server/session";
import type { ApiError, SessionUser } from "@/types";

// Body: { email, password }. Berhasil → cookie sesi httpOnly + data akun.
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json<ApiError>({ error: "Body request harus berupa JSON yang valid." }, { status: 400 });
  }
  if (!body.email || !body.password) {
    return NextResponse.json<ApiError>({ error: "Email dan password wajib diisi." }, { status: 400 });
  }

  const user = await authenticate(body.email, body.password);
  if (!user) return NextResponse.json<ApiError>({ error: LOGIN_FAILED }, { status: 401 });

  const { token, expiresAt } = await createSession(user.id);
  const res = NextResponse.json<{ user: SessionUser }>({ user });
  setSessionCookie(res, token, expiresAt);
  return res;
}
