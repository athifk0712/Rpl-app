import { describe, expect, it } from "vitest";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { GET as adminUsers } from "@/app/api/admin/users/route";
import { GET as listQuotes, POST as createQuote } from "@/app/api/quote-requests/route";
import { GET as getQuote, PATCH } from "@/app/api/quote-requests/[id]/route";
import { SESSION_COOKIE } from "@/lib/auth-rules";
import { hashToken } from "@/server/auth-service";
import { prisma } from "@/server/db";
import type { AdminUserRow, AuthError, QuoteRequest, SessionUser } from "@/types";
import { ACCOUNTS, apiRequest, login, sessionCookie, type AccountName } from "../helpers/auth";

const RFQ = { supplierId: "s10", productId: "p01", businessName: "Toko Kue Mawar", contactName: "Sari", phone: "081298765432", quantity: 120 };

async function newQuote(as: AccountName = "sari"): Promise<QuoteRequest> {
  const res = await createQuote(await apiRequest("/api/quote-requests", { method: "POST", body: RFQ, as }));
  expect(res.status).toBe(201);
  return res.json();
}

async function patch(id: number, body: unknown, as: AccountName) {
  return PATCH(await apiRequest(`/api/quote-requests/${id}`, { method: "PATCH", body, as }), {
    params: Promise.resolve({ id: String(id) }),
  });
}

async function get(id: number, as: AccountName) {
  return getQuote(await apiRequest(`/api/quote-requests/${id}`, { as }), { params: Promise.resolve({ id: String(id) }) });
}

const uniqueEmail = () => `uji-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@umkm.id`;

describe("US6 — login admin & pengguna", () => {
  it("AC1: login benar → 200, cookie sesi httpOnly, dan data akun tanpa hash password", async () => {
    for (const name of ["admin", "sari"] as const) {
      const { email, password, role } = ACCOUNTS[name];
      const res = await login(email.toUpperCase(), password); // email tidak peka huruf besar/kecil
      expect(res.status, name).toBe(200);
      const body = (await res.json()) as { user: SessionUser };
      expect(body.user).toMatchObject({ email, role });
      expect(JSON.stringify(body)).not.toContain("passwordHash");

      const cookie = res.headers.get("set-cookie") ?? "";
      expect(cookie).toContain(`${SESSION_COOKIE}=`);
      expect(cookie).toMatch(/HttpOnly/i);
      expect(cookie).toMatch(/SameSite=lax/i);
    }
  });

  it("AC2: password salah dan email tidak terdaftar → 401 dengan pesan yang sama; field kosong → 400", async () => {
    const wrong = await login(ACCOUNTS.sari.email, "SalahBanget1");
    const unknown = await login("tidak-ada@umkm.id", "SalahBanget1");
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect((await wrong.json()).error).toBe((await unknown.json()).error);
    expect(wrong.cookies.get(SESSION_COOKIE)).toBeUndefined();

    expect((await login("", "")).status).toBe(400);
  });

  it("AC3: password disimpan sebagai hash scrypt, bukan teks asli; token sesi disimpan sebagai hash", async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { email: ACCOUNTS.sari.email } });
    expect(user.passwordHash).toMatch(/^scrypt\$/);
    expect(user.passwordHash).not.toContain(ACCOUNTS.sari.password);

    const token = (await sessionCookie("sari")).split("=")[1];
    expect(await prisma.session.findUnique({ where: { id: token } })).toBeNull();
    expect(await prisma.session.findUnique({ where: { id: hashToken(token) } })).not.toBeNull();
  });

  it("AC4: pendaftaran pengguna UMKM — data valid → 201 & langsung login sebagai PENGGUNA", async () => {
    const email = uniqueEmail();
    const res = await register(
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: { name: "Rina Kurnia", email, password: "Rahasia123", businessName: "Katering Rina", phone: "0813-1111-2222" },
      })
    );
    expect(res.status).toBe(201);
    const { user } = (await res.json()) as { user: SessionUser };
    expect(user).toMatchObject({ email, role: "PENGGUNA", businessName: "Katering Rina", phone: "6281311112222" });

    const cookie = `${SESSION_COOKIE}=${res.cookies.get(SESSION_COOKIE)?.value}`;
    const who = await me(await apiRequest("/api/auth/me", { cookie }));
    expect(((await who.json()) as { user: SessionUser }).user.email).toBe(email);
  });

  it("AC5: pendaftaran ditolak untuk data tidak valid (400) dan email yang sudah dipakai (409); peran tidak bisa dipilih sendiri", async () => {
    const bad = await register(
      await apiRequest("/api/auth/register", { method: "POST", body: { name: "R", email: "bukan-email", password: "pendek", businessName: "", phone: "123" } })
    );
    expect(bad.status).toBe(400);
    const body = (await bad.json()) as AuthError;
    expect(Object.keys(body.fields ?? {}).sort()).toEqual(["businessName", "email", "name", "password", "phone"]);

    for (const password of ["hanyahuruf", "12345678"]) {
      const res = await register(
        await apiRequest("/api/auth/register", {
          method: "POST",
          body: { name: "Rina", email: uniqueEmail(), password, businessName: "Usaha", phone: "081311112222" },
        })
      );
      expect(((await res.json()) as AuthError).fields?.password, password).toBe("Password harus berisi huruf dan angka.");
    }

    const dup = await register(
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: { name: "Sari Lain", email: ACCOUNTS.sari.email, password: "Rahasia123", businessName: "Usaha", phone: "081311112222" },
      })
    );
    expect(dup.status).toBe(409);

    const email = uniqueEmail();
    const sneaky = await register(
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: { name: "Penyusup", email, password: "Rahasia123", businessName: "Usaha", phone: "081311112222", role: "ADMIN" },
      })
    );
    expect(((await sneaky.json()) as { user: SessionUser }).user.role).toBe("PENGGUNA");
  });

  it("AC6: tanpa login, API permintaan penawaran menolak dengan 401", async () => {
    expect((await listQuotes(await apiRequest("/api/quote-requests"))).status).toBe(401);
    expect((await createQuote(await apiRequest("/api/quote-requests", { method: "POST", body: RFQ }))).status).toBe(401);
    const params = { params: Promise.resolve({ id: "1" }) };
    expect((await getQuote(await apiRequest("/api/quote-requests/1"), params)).status).toBe(401);
    expect((await PATCH(await apiRequest("/api/quote-requests/1", { method: "PATCH", body: { status: "DIBATALKAN" } }), params)).status).toBe(401);
    expect((await me(await apiRequest("/api/auth/me", { cookie: `${SESSION_COOKIE}=token-palsu` }))).status).toBe(401);
  });

  it("AC7: pengguna hanya melihat permintaannya sendiri; admin melihat semua", async () => {
    const sari = await newQuote("sari");
    const budi = await newQuote("budi");
    expect(sari.userId).not.toBeNull();

    const listOf = async (as: AccountName) =>
      ((await (await listQuotes(await apiRequest("/api/quote-requests", { as }))).json()) as { quotes: QuoteRequest[] }).quotes.map((q) => q.id);

    const sariIds = await listOf("sari");
    expect(sariIds).toContain(sari.id);
    expect(sariIds).not.toContain(budi.id);
    expect(await listOf("admin")).toEqual(expect.arrayContaining([sari.id, budi.id]));

    // Permintaan milik orang lain dianggap tidak ada (404), baik dibaca maupun diubah.
    expect((await get(budi.id, "sari")).status).toBe(404);
    expect((await patch(budi.id, { status: "DIBATALKAN" }, "sari")).status).toBe(404);
    expect((await get(budi.id, "budi")).status).toBe(200);
    expect((await get(budi.id, "admin")).status).toBe(200);
  });

  it("AC8: hak aksi sesuai peran — admin membalas, pengguna menerima/menolak/membatalkan (selain itu 403)", async () => {
    const quote = await newQuote("sari");

    const userReply = await patch(quote.id, { status: "DIBALAS", offeredPrice: 9000 }, "sari");
    expect(userReply.status).toBe(403);
    expect((await userReply.json()).error).toContain("Hanya admin");

    expect((await patch(quote.id, { status: "DIBATALKAN" }, "admin")).status).toBe(403);
    expect((await createQuote(await apiRequest("/api/quote-requests", { method: "POST", body: RFQ, as: "admin" }))).status).toBe(403);

    expect((await patch(quote.id, { status: "DIBALAS", offeredPrice: 9000 }, "admin")).status).toBe(200);
    expect((await patch(quote.id, { status: "DITERIMA" }, "admin")).status).toBe(403);
    const accepted = await patch(quote.id, { status: "DITERIMA" }, "sari");
    expect(accepted.status).toBe(200);
    expect(((await accepted.json()) as QuoteRequest).status).toBe("DITERIMA");
  });

  it("AC9: daftar akun hanya untuk admin (pengguna 403, tamu 401)", async () => {
    expect((await adminUsers(await apiRequest("/api/admin/users"))).status).toBe(401);
    expect((await adminUsers(await apiRequest("/api/admin/users", { as: "sari" }))).status).toBe(403);

    const res = await adminUsers(await apiRequest("/api/admin/users", { as: "admin" }));
    expect(res.status).toBe(200);
    const { users } = (await res.json()) as { users: AdminUserRow[] };
    expect(users.map((u) => u.email)).toEqual(expect.arrayContaining(Object.values(ACCOUNTS).map((a) => a.email)));
    expect(JSON.stringify(users)).not.toContain("scrypt$");
  });

  it("AC10: logout menghapus sesi di database sehingga cookie lama tidak berlaku; sesi kedaluwarsa ditolak", async () => {
    const res = await login(ACCOUNTS.budi.email, ACCOUNTS.budi.password);
    const cookie = `${SESSION_COOKIE}=${res.cookies.get(SESSION_COOKIE)?.value}`;
    expect((await me(await apiRequest("/api/auth/me", { cookie }))).status).toBe(200);

    const out = await logout(await apiRequest("/api/auth/logout", { method: "POST", cookie }));
    expect(out.status).toBe(200);
    expect(out.cookies.get(SESSION_COOKIE)?.value).toBe("");
    expect((await me(await apiRequest("/api/auth/me", { cookie }))).status).toBe(401);

    const again = await login(ACCOUNTS.budi.email, ACCOUNTS.budi.password);
    const token = again.cookies.get(SESSION_COOKIE)!.value;
    await prisma.session.update({ where: { id: hashToken(token) }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await me(await apiRequest("/api/auth/me", { cookie: `${SESSION_COOKIE}=${token}` }))).status).toBe(401);
    expect(await prisma.session.findUnique({ where: { id: hashToken(token) } })).toBeNull();
  });
});
