import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-rules";
import type { SessionUser } from "@/types";
import { getUserBySessionToken } from "./auth-service";

// Data Access Layer sesi: satu tempat untuk membaca "siapa yang sedang login".
// Pengecekan selalu ke tabel Session (bukan hanya isi cookie), jadi logout & sesi kedaluwarsa langsung berlaku.

// Untuk Server Components. cache() → satu query per render walau dipanggil di layout dan halaman.
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return getUserBySessionToken(token);
});

// Halaman yang wajib login: tamu diarahkan ke /masuk lalu kembali ke halaman asal.
export async function requireUser(returnTo: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(returnTo)}`);
  return user;
}

// Untuk Route Handlers: cookie dibaca dari request, sehingga handler juga bisa diuji langsung di Vitest.
export function getRequestUser(request: NextRequest): Promise<SessionUser | null> {
  return getUserBySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export function setSessionCookie(res: NextResponse, token: string, expiresAt: Date) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, // tidak bisa dibaca JavaScript di browser
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // tidak ikut terkirim pada POST dari situs lain
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}
