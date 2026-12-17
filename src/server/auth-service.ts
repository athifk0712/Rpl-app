import { createHash, randomBytes } from "node:crypto";
import type { User } from "@/generated/prisma/client";
import { isUserRole, normalizeEmail, parseRegistration, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-rules";
import type { AdminUserRow, RegisterFieldErrors, SessionUser } from "@/types";
import { prisma } from "./db";
import { DUMMY_HASH, hashPassword, verifyPassword } from "./password";

export const LOGIN_FAILED = "Email atau password salah.";

export function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: isUserRole(user.role) ? user.role : "PENGGUNA",
    businessName: user.businessName,
    phone: user.phone,
  };
}

// Token sesi dikirim ke browser apa adanya, tetapi di database hanya hash-nya yang disimpan.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Cek email + password. Pesan gagal sengaja sama untuk email tidak terdaftar dan password salah.
export async function authenticate(email: unknown, password: unknown): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
  const pw = typeof password === "string" ? password : "";
  const valid = await verifyPassword(pw, user?.passwordHash ?? DUMMY_HASH);
  return user && valid ? toSessionUser(user) : null;
}

export async function createSession(userId: number): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  await prisma.$transaction([
    // Sekalian bersihkan sesi kedaluwarsa milik akun ini.
    prisma.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } }),
    prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } }),
  ]);
  return { token, expiresAt };
}

export async function getUserBySessionToken(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { id: hashToken(token) }, include: { user: true } });
  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  return toSessionUser(session.user);
}

export async function deleteSession(token: string | undefined | null): Promise<void> {
  if (token) await prisma.session.deleteMany({ where: { id: hashToken(token) } });
}

type RegisterResult =
  | { ok: true; user: SessionUser }
  | { ok: false; status: 400 | 409; error: string; fields: RegisterFieldErrors };

// Pendaftaran terbuka hanya untuk pengguna UMKM. Akun admin dibuat lewat seed, bukan dari formulir.
export async function registerUser(body: unknown): Promise<RegisterResult> {
  const { input, errors } = parseRegistration(body);
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, error: "Data pendaftaran belum valid.", fields: errors };
  }
  const taken = { ok: false as const, status: 409 as const, error: "Email sudah terdaftar.", fields: { email: "Email sudah terdaftar. Silakan masuk." } };
  if (await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } })) return taken;

  try {
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: await hashPassword(input.password),
        role: "PENGGUNA",
        businessName: input.businessName,
        phone: input.phone,
      },
    });
    return { ok: true, user: toSessionUser(user) };
  } catch (e) {
    // Dua pendaftaran bersamaan dengan email yang sama: constraint unik di database yang memutuskan.
    if ((e as { code?: string }).code === "P2002") return taken;
    throw e;
  }
}

export async function listUsers(): Promise<AdminUserRow[]> {
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { quoteRequests: true } } },
  });
  return users.map((u) => ({ ...toSessionUser(u), createdAt: u.createdAt.toISOString(), quoteCount: u._count.quoteRequests }));
}
