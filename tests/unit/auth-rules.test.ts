import { describe, expect, it } from "vitest";
import { canChangeQuoteStatus, parseRegistration, passwordProblem, safeNextPath, STATUS_ACTOR } from "@/lib/auth-rules";
import { QUOTE_STATUSES } from "@/lib/quote-status";
import { hashPassword, verifyPassword } from "@/server/password";

describe("aturan peran untuk perubahan status RFQ", () => {
  it.each([
    ["ADMIN", "DIBALAS", true],
    ["ADMIN", "DITERIMA", false],
    ["ADMIN", "DITOLAK", false],
    ["ADMIN", "DIBATALKAN", false],
    ["PENGGUNA", "DIBALAS", false],
    ["PENGGUNA", "DITERIMA", true],
    ["PENGGUNA", "DITOLAK", true],
    ["PENGGUNA", "DIBATALKAN", true],
  ] as const)("%s → %s: %s", (role, status, allowed) => {
    expect(canChangeQuoteStatus(role, status)).toBe(allowed);
  });

  it("tidak ada peran yang boleh mengembalikan status ke BARU", () => {
    expect(STATUS_ACTOR.BARU).toBeNull();
    expect(QUOTE_STATUSES.every((s) => STATUS_ACTOR[s] !== undefined)).toBe(true);
  });
});

describe("validasi password & pendaftaran", () => {
  it.each([
    ["pendek1", "minimal"],
    ["hanyahuruf", "huruf dan angka"],
    ["123456789", "huruf dan angka"],
    ["a1".repeat(37), "maksimal"],
  ])("%j ditolak (%s)", (password, message) => {
    expect(passwordProblem(password)).toMatch(message);
  });

  it("password valid tidak di-trim dan email dinormalkan", () => {
    const { input, errors } = parseRegistration({
      name: "  Rina  ",
      email: "  Rina@UMKM.id ",
      password: " Rahasia123 ",
      businessName: "Katering",
      phone: "+62 813-1111-2222",
    });
    expect(errors).toEqual({});
    expect(input).toMatchObject({ name: "Rina", email: "rina@umkm.id", password: " Rahasia123 ", phone: "6281311112222" });
  });
});

describe("hash password (scrypt)", () => {
  it("password sama menghasilkan hash berbeda (salt acak) dan tetap bisa diverifikasi", async () => {
    const a = await hashPassword("Rahasia123");
    const b = await hashPassword("Rahasia123");
    expect(a).not.toBe(b);
    expect(await verifyPassword("Rahasia123", a)).toBe(true);
    expect(await verifyPassword("rahasia123", a)).toBe(false);
    expect(await verifyPassword("Rahasia123", "format-rusak")).toBe(false);
  });
});

describe("safeNextPath mencegah open redirect setelah login", () => {
  it.each([
    ["/permintaan?status=BARU", "/permintaan?status=BARU"],
    ["/suppliers/s01#penawaran", "/suppliers/s01#penawaran"],
    ["https://jahat.com", "/"],
    ["//jahat.com", "/"],
    ["/\\jahat.com", "/"],
    ["javascript:alert(1)", "/"],
    [undefined, "/"],
  ])("%j → %j", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });
});
