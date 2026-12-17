import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-rules";
import { deleteSession } from "@/server/auth-service";
import { clearSessionCookie } from "@/server/session";

// Hapus sesi di database (token lama tidak bisa dipakai lagi) dan cookie di browser.
export async function POST(request: NextRequest) {
  await deleteSession(request.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
