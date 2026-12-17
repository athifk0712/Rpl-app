import { NextResponse, type NextRequest } from "next/server";
import { createSession, registerUser } from "@/server/auth-service";
import { setSessionCookie } from "@/server/session";
import type { ApiError, AuthError, SessionUser } from "@/types";

// Pendaftaran akun pengguna UMKM. Berhasil → langsung masuk (cookie sesi ikut dikirim).
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Body request harus berupa JSON yang valid." }, { status: 400 });
  }

  const result = await registerUser(body);
  if (!result.ok) return NextResponse.json<AuthError>({ error: result.error, fields: result.fields }, { status: result.status });

  const { token, expiresAt } = await createSession(result.user.id);
  const res = NextResponse.json<{ user: SessionUser }>({ user: result.user }, { status: 201 });
  setSessionCookie(res, token, expiresAt);
  return res;
}
